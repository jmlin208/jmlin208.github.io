import { Button, FileInput, PanelLabel, useFileDrop, WelcomeItem, WelcomeScreen } from "@pocket/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { decodeQrCodes, type QrCode } from "./decoder";
import { imageAccept, loadImage, pickImageFile, readClipboardImage } from "./image";
import { ImageView } from "./ImageView";
import { Results } from "./Results";

type Opened = {
  url: string;
  width: number;
  height: number;
  // 还在识别时是 undefined
  codes: QrCode[] | undefined;
};

// 只用来决定快捷键提示怎么写
const pasteKey =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘V" : "Ctrl+V";

export default function QrView() {
  const [image, setImage] = useState<Opened>();
  const [error, setError] = useState<string>();
  // 多码时正指着的那个，图上的描边和结果卡片一起加深
  const [active, setActive] = useState<number>();
  const input = useRef<HTMLInputElement>(null);
  // 连着打开几张时只认最后一张
  const latest = useRef(0);

  const openFiles = useCallback(async (files: ArrayLike<File>) => {
    const file = pickImageFile(files);
    if (!file) {
      setError("Only image files");
      return;
    }

    const turn = ++latest.current;
    let loaded;
    try {
      loaded = await loadImage(file);
    } catch {
      if (turn === latest.current) setError("Couldn't read this image");
      return;
    }
    if (turn !== latest.current) {
      URL.revokeObjectURL(loaded.url);
      return;
    }

    const { url, pixels } = loaded;
    setError(undefined);
    setActive(undefined);
    // 先把图显示出来，识别完再补上结果
    setImage({ url, width: pixels.width, height: pixels.height, codes: undefined });

    let codes: QrCode[] = [];
    try {
      codes = await decodeQrCodes(pixels);
    } catch {
      // 解码器自己出错，按没找到处理
    }
    setImage((current) => (current?.url === url ? { ...current, codes } : current));
  }, []);
  const dragging = useFileDrop(openFiles);

  // 换图或离开工具时释放上一张
  const url = image?.url;
  useEffect(() => {
    if (!url) return;
    return () => URL.revokeObjectURL(url);
  }, [url]);

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      // 事件结束后 clipboardData 就读不到了，先拷出来
      const files = Array.from(event.clipboardData?.files ?? []);
      if (files.length === 0) return;
      event.preventDefault();
      void openFiles(files);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [openFiles]);

  // 点按钮读剪贴板，浏览器可能要用户授权；按粘贴键走上面的 paste 事件，不需要
  const pasteFromClipboard = async () => {
    let file;
    try {
      file = await readClipboardImage();
    } catch {
      setError(`Clipboard access was blocked. Press ${pasteKey} instead`);
      return;
    }
    if (file) void openFiles([file]);
    else setError("No image in the clipboard");
  };

  const fileInput = <FileInput ref={input} accept={imageAccept} onFiles={openFiles} />;
  const pickFile = () => input.current?.click();

  if (!image) {
    return (
      <WelcomeScreen
        title="Read a QR code"
        subtitle="From a screenshot, a photo, or any image"
        hint="Drop an image anywhere"
        dragging={dragging}
        error={error}
      >
        <WelcomeItem icon="M2 3h12v10H2zM2 11l3.5-3.5 3 3 2-2L14 12" onClick={pickFile}>
          Open image…
        </WelcomeItem>
        <WelcomeItem
          icon="M5.5 3.5h-2v10h9v-10h-2M5.5 2h5v3h-5z"
          shortcut={pasteKey}
          onClick={pasteFromClipboard}
        >
          Paste from clipboard
        </WelcomeItem>
        {fileInput}
      </WelcomeScreen>
    );
  }

  const imageActions = (
    <>
      {error && (
        <span role="status" className="text-sm whitespace-nowrap text-danger">
          {error}
        </span>
      )}
      <Button onClick={pickFile}>Open image…</Button>
    </>
  );

  return (
    <div className="relative grid h-full grid-cols-1 gap-6 md:grid-cols-2">
      <section className="flex min-h-0 flex-col">
        <PanelLabel title="Image" actions={imageActions} />
        {/* 上下排列时给个固定高度，不然图片是绝对定位的，这一格会被结果挤没 */}
        <div className="h-64 md:h-auto md:min-h-0 md:flex-1">
          <ImageView
            url={image.url}
            width={image.width}
            height={image.height}
            codes={image.codes ?? []}
            active={active}
            onActive={setActive}
          />
        </div>
      </section>
      <section className="flex min-h-0 flex-col">
        <PanelLabel title="Result" />
        {/* 右边和下边各留 4px，卡片的投影才不会被滚动容器裁掉 */}
        <div className="min-h-0 flex-1 overflow-auto pr-1 pb-1">
          <Results codes={image.codes} active={active} onActive={setActive} />
        </div>
      </section>
      {fileInput}
      {/* 不拦鼠标事件，拖放照常落到下面的元素上 */}
      {dragging && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center border border-accent bg-paper/90 text-accent">
          Release to read this image
        </div>
      )}
    </div>
  );
}
