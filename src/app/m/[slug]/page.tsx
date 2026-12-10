import { Suspense } from "react";
import { WishYouKnew } from "@/components/WishYouKnew";

type Params = Promise<{ slug: string }>;

async function Moment({ params }: { params: Params }) {
  const { slug } = await params;
  return <WishYouKnew key={slug} slug={slug} />;
}

// Cache Components: the slug is request data, so read it inside Suspense.
export default function MomentPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="h-svh bg-ink" />}>
      <Moment params={params} />
    </Suspense>
  );
}
