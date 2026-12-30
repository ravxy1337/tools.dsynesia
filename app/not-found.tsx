import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="py-16">
      <div className="surface-card p-6 max-w-[520px]">
        <div className="tag-pill mb-3">404</div>
        <h1 className="text-[20px] font-semibold m-0 mb-2">
          Halaman tidak ditemukan
        </h1>
        <p
          className="text-[13px] m-0 mb-5"
          style={{ color: "var(--text-secondary)" }}
        >
          Utilitas atau alamat yang diminta tidak tersedia di tools.dsynesia.com.
        </p>
        <Link href="/" className="btn btn-primary">
          <ArrowLeft size={14} strokeWidth={1.6} />
          <span>Kembali ke Daftar Tools</span>
        </Link>
      </div>
    </div>
  );
}

