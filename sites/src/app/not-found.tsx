import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl space-y-4 py-16 text-center">
      <h1 className="text-3xl font-black text-ink">페이지를 찾을 수 없습니다</h1>
      <p className="text-sub">주소가 바뀌었거나 삭제된 글일 수 있습니다.</p>
      <Link
        href="/"
        className="inline-block border border-accent px-4 py-2 text-sm font-bold text-accent hover:bg-accent hover:text-white"
      >
        홈으로 돌아가기
      </Link>
    </div>
  );
}
