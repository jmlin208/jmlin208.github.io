import type { Ref } from "react";

type FileInputProps = {
  ref: Ref<HTMLInputElement>;
  accept: string;
  onFiles: (files: File[]) => void;
};

// 隐藏的文件选择框，用 ref.current?.click() 打开
export function FileInput({ ref, accept, onFiles }: FileInputProps) {
  return (
    <input
      ref={ref}
      type="file"
      accept={accept}
      hidden
      onChange={(event) => {
        // 先拷一份：清空 value 时 Chrome 会连带清掉原来的 FileList
        const files = Array.from(event.target.files ?? []);
        // 清空后同一个文件还能再选一次
        event.target.value = "";
        if (files.length > 0) onFiles(files);
      }}
    />
  );
}
