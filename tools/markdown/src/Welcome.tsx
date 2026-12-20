import { FileInput, WelcomeItem, WelcomeScreen } from "@pocket/ui";
import { FolderOpen, Plus } from "lucide-react";
import { useRef } from "react";
import { fileAccept } from "./file";

export type WelcomeProps = {
  dragging: boolean;
  error: string | undefined;
  onNew: () => void;
  onOpen: (files: ArrayLike<File>) => void;
};

// 进入工具时的欢迎页：新建、选文件，或者把文件拖进窗口
export function Welcome({ dragging, error, onNew, onOpen }: WelcomeProps) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <WelcomeScreen
      title="Preview Markdown"
      subtitle="Write it here, or open a file"
      hint="Drop a Markdown file anywhere"
      dragging={dragging}
      error={error}
    >
      <WelcomeItem icon={Plus} onClick={onNew}>
        New file
      </WelcomeItem>
      <WelcomeItem icon={FolderOpen} onClick={() => input.current?.click()}>
        Open file…
      </WelcomeItem>
      <FileInput ref={input} accept={fileAccept} onFiles={onOpen} />
    </WelcomeScreen>
  );
}
