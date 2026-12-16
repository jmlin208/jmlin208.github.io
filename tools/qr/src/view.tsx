import { Button, FileInput, PanelLabel, useFileDrop, WelcomeItem, WelcomeScreen } from "@pocket/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { decodeQrCodes, type QrCode } from "./decoder";
import { imageAccept, pickImageFile, readClipboardImage, readPixels } from "./image";
import { Results } from "./Results";

// 只用来决定快捷键提示怎么写
const pasteKey =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘V" : "Ctrl+V";

export default function QrView() {
  // undefined：还没读过图片；codes 为 undefined：正在识别
  const [result, setResult] = useState<{ codes: QrCode[] | undefined }>();
  const [error, setError] = useState<string>();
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
    let pixels;
    try {
      pixels = await readPixels(file);
    } catch {
      if (turn === latest.current) setError("Couldn't read this image");
      return;
    }
    if (turn !== latest.current) return;

    setError(undefined);
    setResult({ codes: undefined });

    let codes: QrCode[] = [];
    try {
      codes = await decodeQrCodes(pixels);
    } catch {
      // 解码器自己出错，按没找到处理
    }
    if (turn === latest.current) setResult({ codes });
  }, []);
  const dragging = useFileDrop(openFiles);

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

  if (!result) {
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

  const actions = (
    <>
      {error && (
        <span role="status" className="text-sm whitespace-nowrap text-danger">
          {error}
        </span>
      )}
      <Button onClick={pickFile}>Open image…</Button>
    </>
  );

  // 不显示图片，只列出读到的内容
  return (
    <div className="relative flex h-full flex-col">
      <PanelLabel title="Result" actions={actions} />
      {/* 右边和下边各留 4px，卡片的投影才不会被滚动容器裁掉 */}
      <div className="min-h-0 flex-1 overflow-auto pr-1 pb-1">
        <Results codes={result.codes} />
      </div>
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
