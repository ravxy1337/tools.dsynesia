import {
  ArrowLeftRight,
  Binary,
  Braces,
  Clock,
  Code,
  FileKey,
  KeyRound,
  Link,
  ListFilter,
  Network,
  Shield,
} from "lucide-react";
import type { ToolIconName } from "@/lib/tools-registry";

interface ToolIconProps {
  name: ToolIconName;
  size?: number;
}

export function ToolIcon({ name, size = 16 }: ToolIconProps) {
  const props = { size, strokeWidth: 1.6, className: "shrink-0" };

  switch (name) {
    case "network":
      return <Network {...props} />;
    case "list-filter":
      return <ListFilter {...props} />;
    case "shield":
      return <Shield {...props} />;
    case "key-round":
      return <KeyRound {...props} />;
    case "binary":
      return <Binary {...props} />;
    case "link":
      return <Link {...props} />;
    case "arrow-left-right":
      return <ArrowLeftRight {...props} />;
    case "code":
      return <Code {...props} />;
    case "file-key":
      return <FileKey {...props} />;
    case "braces":
      return <Braces {...props} />;
    case "clock":
      return <Clock {...props} />;
  }
}

