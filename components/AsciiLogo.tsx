const DSYNESIA_ASCII = [
  "██████╗ ███████╗██╗   ██╗███╗   ██╗███████╗███████╗██╗ █████╗",
  "██╔══██╗██╔════╝╚██╗ ██╔╝████╗  ██║██╔════╝██╔════╝██║██╔══██╗",
  "██║  ██║███████╗ ╚████╔╝ ██╔██╗ ██║█████╗  ███████╗██║███████║",
  "██║  ██║╚════██║  ╚██╔╝  ██║╚██╗██║██╔══╝  ╚════██║██║██╔══██║",
  "██████╔╝███████║   ██║   ██║ ╚████║███████╗███████║██║██║  ██║",
  "╚═════╝ ╚══════╝   ╚═╝   ╚═╝  ╚═══╝╚══════╝╚══════╝╚═╝╚═╝  ╚═╝",
].join("\n");

interface AsciiLogoProps {
  variant: "sidebar" | "mobile";
}

export function AsciiLogo({ variant }: AsciiLogoProps) {
  return (
    <div
      role="img"
      aria-label="DSYNESIA"
      className={`ascii-logo ${
        variant === "sidebar" ? "ascii-logo--sidebar" : "ascii-logo--mobile"
      }`}
    >
      {DSYNESIA_ASCII}
    </div>
  );
}

