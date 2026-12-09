"use client";

import { useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { ChatDesk } from "@/features/chat/ChatDesk";
import { EditorialColumn } from "@/features/frontpage/EditorialColumn";
import { WireColumn } from "@/features/frontpage/WireColumn";
import { useHeadlines, useWire } from "@/features/news/hooks";
import { LeadStory } from "@/features/news/LeadStory";
import { HeadlineList } from "@/features/news/NewsLists";
import { Ticker } from "@/features/news/Ticker";

export default function Home() {
  const headlines = useHeadlines();
  const wire = useWire();
  const [leadIndex, setLeadIndex] = useState(0);

  const items = headlines.data ?? [];
  const emptyMessage =
    headlines.error || (!headlines.loading && items.length === 0 ? "As agências ainda não enviaram as manchetes." : "");

  return (
    <PageShell banner={<Ticker items={wire} />}>
      <main className="front-grid">
        <EditorialColumn />

        <div className="column column-main">
          <h2 className="column-head">
            Manchetes do dia <small>atualizado a cada 5 min</small>
          </h2>
          <LeadStory headlines={items} error={emptyMessage} onRetry={headlines.reload} onChange={setLeadIndex} />
          <HeadlineList items={items.filter((_, i) => i !== leadIndex).slice(0, 4)} />
          <hr className="rule-double" />
          <ChatDesk />
        </div>

        <WireColumn wire={wire} />
      </main>
    </PageShell>
  );
}
