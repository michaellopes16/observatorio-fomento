import { and, desc, eq, gte } from "drizzle-orm";
import { getDb } from "../../../db";
import {
  emailOutbox,
  monitoredSources,
  notifications,
  opportunities,
  profiles,
  scanRuns,
  users,
} from "../../../db/schema";

const ADMIN_EMAIL = "michaellb17@gmail.com";
const DEFAULT_SOURCES = [
  {
    name: "CNPq — Chamadas abertas",
    url: "https://www.gov.br/cnpq/pt-br/chamadas/abertas-para-submissao",
  },
  {
    name: "CAPES — Editais",
    url: "https://www.gov.br/capes/pt-br/assuntos/editais-e-resultados-capes",
  },
  {
    name: "FINEP — Chamadas públicas",
    url: "https://www.finep.gov.br/chamadas-publicas/chamadaspublicas?situacao=aberta",
  },
  {
    name: "FUNCAP — Editais",
    url: "https://montenegro.funcap.ce.gov.br/sugba/editais/",
  },
  {
    name: "IFCE — Pesquisa e inovação",
    url: "https://portal.ifce.edu.br/institucional/pesquisa-pos-graduacao-e-inovacao/editais/",
  },
  {
    name: "GREat/UFC — Oportunidades",
    url: "https://www.great.ufc.br/oportunidades/",
  },
  {
    name: "Fulbright Brasil — Bolsas",
    url: "https://fulbright.org.br/bolsas-para-brasileiros/",
  },
];
const MONTHS: Record<string, number> = {
  janeiro: 0,
  fevereiro: 1,
  março: 2,
  marco: 2,
  abril: 3,
  maio: 4,
  junho: 5,
  julho: 6,
  agosto: 7,
  setembro: 8,
  outubro: 9,
  novembro: 10,
  dezembro: 11,
};
const decode = (s: string) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
const fmt = (d: Date) =>
  `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear()}`;
const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!,
  );
function emailDigest(
  items: Array<typeof opportunities.$inferInsert>,
  openCount: number,
) {
  const subject = `${items.length === 1 ? "Nova oportunidade" : `${items.length} novas oportunidades`} no Observatório de Fomento`;
  const cards = items
    .map(
      (item) => `<tr><td style="padding:0 0 16px"><table role="presentation" width="100%" style="border:1px solid #dbeafe;border-radius:14px;background:#ffffff"><tr><td style="padding:20px"><div style="font-size:12px;font-weight:700;color:#2563eb;text-transform:uppercase;letter-spacing:.08em">${escapeHtml(item.agency)} · ${escapeHtml(item.area)}</div><h2 style="font-size:18px;line-height:1.35;color:#0f172a;margin:8px 0">${escapeHtml(item.title)}</h2><p style="font-size:14px;line-height:1.6;color:#475569;margin:0 0 12px">${escapeHtml(item.summary)}</p><p style="font-size:14px;color:#0f172a;margin:0 0 14px"><strong>Prazo:</strong> ${escapeHtml(item.deadline)} &nbsp;·&nbsp; <strong>Valor:</strong> ${escapeHtml(item.value)}</p><a href="${escapeHtml(item.url)}" style="display:inline-block;background:#2563eb;color:#fff;text-decoration:none;font-size:14px;font-weight:700;padding:10px 16px;border-radius:9px">Ver edital completo</a></td></tr></table></td></tr>`,
    )
    .join("");
  const html = `<!doctype html><html><body style="margin:0;background:#eff6ff;font-family:Arial,sans-serif"><table role="presentation" width="100%"><tr><td align="center" style="padding:32px 16px"><table role="presentation" width="100%" style="max-width:640px"><tr><td style="padding:0 0 24px"><div style="font-size:24px;font-weight:800;color:#0f4c81">Observatório <span style="color:#38bdf8">de Fomento</span></div><h1 style="font-size:28px;line-height:1.2;color:#0f172a;margin:24px 0 8px">Encontramos ${items.length === 1 ? "uma nova oportunidade" : `${items.length} novas oportunidades`}</h1><p style="font-size:16px;line-height:1.6;color:#475569;margin:0">Há agora ${openCount} oportunidades abertas. Veja abaixo o resumo das novidades confirmadas nesta varredura.</p></td></tr>${cards}<tr><td style="font-size:12px;line-height:1.5;color:#64748b;padding-top:8px">Você recebeu este alerta porque ativou e-mails de oportunidades no seu perfil. Desative essa opção a qualquer momento nas configurações.</td></tr></table></td></tr></table></body></html>`;
  const plainText = `Observatório de Fomento\n\n${items.length === 1 ? "Nova oportunidade confirmada" : `${items.length} novas oportunidades confirmadas`}. Há agora ${openCount} oportunidades abertas.\n\n${items.map((item) => `${item.title}\n${item.agency} · ${item.area}\nPrazo: ${item.deadline} · Valor: ${item.value}\n${item.summary}\n${item.url}`).join("\n\n")}\n\nVocê recebeu este alerta porque ativou e-mails de oportunidades no seu perfil.`;
  return { subject, html, plainText };
}
async function sendQueuedEmails(db: ReturnType<typeof getDb>) {
  const runtime = process.env as {
    RESEND_API_KEY?: string;
    ALERT_FROM_EMAIL?: string;
  };
  if (!runtime.RESEND_API_KEY || !runtime.ALERT_FROM_EMAIL) return;
  const queued = await db
    .select()
    .from(emailOutbox)
    .where(eq(emailOutbox.status, "pending"))
    .limit(50);
  for (const message of queued) {
    const [claimed] = await db
      .update(emailOutbox)
      .set({ status: "sending", error: "" })
      .where(
        and(
          eq(emailOutbox.id, message.id),
          eq(emailOutbox.status, "pending"),
        ),
      )
      .returning({ id: emailOutbox.id });
    if (!claimed) continue;
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          authorization: `Bearer ${runtime.RESEND_API_KEY}`,
          "content-type": "application/json",
          "idempotency-key": `observatorio-${message.id}-${message.eventKey}`,
        },
        body: JSON.stringify({
          from: `Observatório de Fomento <${runtime.ALERT_FROM_EMAIL}>`,
          to: [message.recipientEmail],
          subject: message.subject,
          html: message.html,
          text: message.plainText,
        }),
      });
      if (!response.ok) throw new Error((await response.text()).slice(0, 500));
      await db
        .update(emailOutbox)
        .set({
          status: "sent",
          sentAt: new Date().toISOString(),
          error: "",
        })
        .where(eq(emailOutbox.id, message.id));
    } catch (error) {
      await db
        .update(emailOutbox)
        .set({
          status: "pending",
          error: error instanceof Error ? error.message : "Falha no envio",
        })
        .where(eq(emailOutbox.id, message.id));
    }
  }
}
function parseDate(value: string) {
  let m = value.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](20\d{2})/);
  if (m) return new Date(Date.UTC(+m[3], +m[2] - 1, +m[1], 23, 59, 59));
  m = value.toLowerCase().match(/(\d{1,2})\s+de\s+([a-zç]+)\s+de\s+(20\d{2})/);
  if (m && MONTHS[m[2]] !== undefined)
    return new Date(Date.UTC(+m[3], MONTHS[m[2]], +m[1], 23, 59, 59));
  return null;
}
function extractDeadline(text: string) {
  const clean = decode(text),
    contexts = [
      ...clean.matchAll(
        /(?:inscri(?:ção|ções)|submiss(?:ão|ões)|candidat(?:ura|uras)|propostas?).{0,500}/gi,
      ),
    ].map((x) => x[0]);
  for (const context of contexts) {
    const dates = [
      ...context.matchAll(
        /\d{1,2}[\/.-]\d{1,2}[\/.-]20\d{2}|\d{1,2}\s+de\s+[a-zç]+\s+de\s+20\d{2}/gi,
      ),
    ]
      .map((x) => parseDate(x[0]))
      .filter(Boolean) as Date[];
    if (dates.length) return dates[0];
  }
  return null;
}
const absolute = (href: string, base: string) => {
  try {
    const u = new URL(href, base);
    u.hash = "";
    return u.protocol.startsWith("http") ? u.toString() : "";
  } catch {
    return "";
  }
};
function kindFor(text: string) {
  const t = text.toLowerCase();
  if (
    /exterior|internacional|fulbright|sanduíche|sanduiche|mobilidade|coopera|\\/paises\\/|bolsas-e-auxilios-internacionais/.test(
      t,
    )
  )
    return "international";
  if (/bolsa|bolsista|estágio|estagio|seleção de estudante/.test(t))
    return "national";
  return "funding";
}
function areaFor(title: string, body = "", pageUrl = "") {
  const heading = title.toLowerCase();
  const location = pageUrl.toLowerCase();
  if (
    /internacional|exterior|coopera|sanduíche|sanduiche/.test(heading) ||
    /bolsas-e-auxilios-internacionais|\/paises\//.test(location)
  )
    return "Cooperação Internacional";
  if (/inteligência artificial|inteligencia artificial|\bia\b/.test(heading))
    return "Inteligência Artificial";
  if (/saúde|saude|biotec|doença/.test(heading))
    return "Saúde e Biotecnologia";
  if (/educa|ensino|formação/.test(heading)) return "Educação e Formação";
  if (/agro|rural|agric/.test(heading)) return "Agropecuária";
  if (/ambiente|clima|sustent|amazônia|amazonia/.test(heading))
    return "Meio Ambiente";
  if (/rede de pesquisa|desenvolvimento regional/.test(heading))
    return "Pesquisa e Inovação";
  const t = `${heading} ${body.toLowerCase()}`;
  if (/inteligência artificial|inteligencia artificial|\bia\b/.test(t))
    return "Inteligência Artificial";
  if (/saúde|saude|biotec|doença/.test(t)) return "Saúde e Biotecnologia";
  if (/educa|ensino|formação/.test(t)) return "Educação e Formação";
  if (/agro|rural|agric/.test(t)) return "Agropecuária";
  if (/ambiente|clima|sustent/.test(t)) return "Meio Ambiente";
  return "Pesquisa e Inovação";
}
function docsFor(text: string) {
  const t = text.toLowerCase(),
    docs: string[] = [];
  if (/lattes|currículo|curriculo/.test(t))
    docs.push("Currículo Lattes atualizado");
  if (/projeto|plano de trabalho|proposta/.test(t))
    docs.push("Projeto ou plano de trabalho");
  if (/orçamento|orcamento/.test(t)) docs.push("Orçamento detalhado");
  if (/carta.{0,30}(convite|anuência|anuencia|recomenda)/.test(t))
    docs.push("Carta de convite, anuência ou recomendação");
  if (/proficiência|proficiencia/.test(t))
    docs.push("Comprovante de proficiência");
  if (/histórico|historico/.test(t)) docs.push("Histórico acadêmico");
  return docs.length
    ? docs.slice(0, 5)
    : ["Consultar documentação obrigatória na chamada oficial"];
}
function titleFrom(html: string) {
  const m =
    html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) ||
    html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return decode(m?.[1] || "").slice(0, 240);
}
function agencyFor(source: string) {
  return source.split(/[—–-]/)[0].trim().slice(0, 80);
}
function summaryFrom(html: string, title: string) {
  const matches = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((x) => decode(x[1]))
    .filter((x) => x.length > 80 && !/cookie|compartilh|navega/i.test(x));
  return (
    matches.find(
      (x) => !x.toLowerCase().includes(title.toLowerCase().slice(0, 35)),
    ) ||
    "Consulte a página oficial para conhecer objetivos, público elegível e condições."
  ).slice(0, 360);
}
function publishedFrom(html: string) {
  const text = decode(html),
    m = text.match(/publicad[oa]\s+em\s+(\d{1,2}[\/.-]\d{1,2}[\/.-]20\d{2})/i);
  return (
    m?.[1]?.replaceAll("-", "/").replaceAll(".", "/") ||
    "Consultar página oficial"
  );
}
function valueFrom(html: string) {
  const text = decode(html),
    m = text.match(
      /(?:valor|recursos?|orçamento).{0,80}(R\$\s?[\d.,]+(?:\s?(?:mil|milhão|milhões))?)/i,
    );
  return m?.[1] || "Consultar valores na chamada";
}
function pdfFrom(html: string, pageUrl: string) {
  if (/\.pdf(?:$|[?#])/i.test(pageUrl)) return pageUrl;
  const candidates: Array<{ url: string; score: number }> = [];
  for (const match of html.matchAll(
    /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
  )) {
    const label = decode(match[2]),
      url = absolute(match[1], pageUrl),
      combined = `${label} ${url}`;
    if (
      !url ||
      !/(\.pdf(?:\/|$|[?#])|@@display-file\/file)/i.test(url) ||
      /(resultado|homologa|classifica|recurso|retifica|cronograma|formulário|formulario|anexo)/i.test(
        combined,
      )
    )
      continue;
    let score = 1;
    if (/edital|chamada|texto completo|inteiro teor/i.test(label)) score += 5;
    if (/\.pdf(?:$|[?#])/i.test(url)) score += 2;
    if (/edital|chamada/i.test(url)) score += 2;
    if (combined.includes(String(new Date().getUTCFullYear()))) score += 4;
    candidates.push({ url, score });
  }
  return candidates.sort((a, b) => b.score - a.score)[0]?.url || "";
}
async function fetchText(url: string) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "ObservatorioEditais/1.0 (+monitoramento acadêmico)",
    },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const type = response.headers.get("content-type") || "";
  if (!type.includes("html") && !type.includes("text")) return "";
  return (await response.text()).slice(0, 1500000);
}
function candidatesFrom(html: string, base: string) {
  const found = new Map<string, string>();
  for (const m of html.matchAll(
    /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
  )) {
    const label = decode(m[2]),
      url = absolute(m[1], base);
    if (
      !url ||
      url === base ||
      !/(edital|chamada|bolsa|seleção|selecao|oportunidade|fomento)/i.test(
        label + " " + url,
      ) ||
      /(resultado|homologa|classifica|arquivo|encerrad|revogad)/i.test(
        label + " " + url,
      )
    )
      continue;
    found.set(url, label);
  }
  return [...found].slice(0, 40);
}
async function validate(url: string, source: { name: string; url: string }) {
  const html = await fetchText(url);
  if (!html) return null;
  const text = decode(html),
    title = titleFrom(html);
  if (
    !title ||
    title.length < 12 ||
    /(resultado|homologa|classifica|encerrad|revogad)/i.test(title)
  )
    return null;
  const deadline = extractDeadline(html);
  if (!deadline || deadline.getTime() < Date.now()) return null;
  const specific =
    /(edital|chamada|processo seletivo|seleção|selecao)\s*(?:públic[oa])?\s*(?:n[º°o.]*)?\s*\d/i.test(
      title + " " + text.slice(0, 50000),
    );
  if (!specific) return null;
  return {
    url,
    pdfUrl: pdfFrom(html, url),
    title,
    agency: agencyFor(source.name),
    kind: kindFor(title + " " + source.name + " " + url),
    area: areaFor(title, text.slice(0, 5000), url),
    summary: summaryFrom(html, title),
    published: publishedFrom(html),
    deadline: fmt(deadline),
    deadlineIso: deadline.toISOString(),
    value: valueFrom(html),
    docs: JSON.stringify(docsFor(text.slice(0, 50000))),
    featured: false,
    sourceUrl: source.url,
    verifiedAt: new Date().toISOString(),
  };
}
async function runScan() {
  const db = getDb(),
    startedAt = new Date().toISOString();
  const [run] = await db
    .insert(scanRuns)
    .values({
      startedAt,
      status: "running",
      sourcesChecked: 0,
      candidatesChecked: 0,
      openFound: 0,
      error: "",
    })
    .returning();
  const storedSources = await db
    .select()
    .from(monitoredSources)
    .where(eq(monitoredSources.email, ADMIN_EMAIL));
  const sourceMap = new Map(
    DEFAULT_SOURCES.map((source) => [source.url, { ...source, active: true }]),
  );
  for (const source of storedSources)
    sourceMap.set(source.url, {
      name: source.name,
      url: source.url,
      active: source.active,
    });
  const sources = [...sourceMap.values()];
  let checked = 0,
    found = 0;
  const newItems: Array<typeof opportunities.$inferInsert> = [];
  const errors: string[] = [];
  for (const source of sources.filter((s) => s.active)) {
    try {
      const index = await fetchText(source.url);
      const candidates = candidatesFrom(index, source.url);
      checked += candidates.length;
      const validated = await Promise.all(
        candidates.map(([url]) => validate(url, source).catch(() => null)),
      );
      const validItems = validated.filter(Boolean);
      if (!validItems.length) {
        errors.push(
          `${source.name}: nenhum candidato pôde ser confirmado; registros anteriores foram preservados`,
        );
        continue;
      }
      await db
        .update(opportunities)
        .set({ active: false })
        .where(eq(opportunities.sourceUrl, source.url));
      for (const item of validItems) {
        const [existing] = await db
          .select({ id: opportunities.id })
          .from(opportunities)
          .where(eq(opportunities.url, item!.url))
          .limit(1);
        const currentItem = { ...item!, active: true };
        await db
          .insert(opportunities)
          .values(currentItem)
          .onConflictDoUpdate({ target: opportunities.url, set: currentItem });
        if (!existing) {
          found++;
          newItems.push(currentItem);
          const profileEmails = (
              await db.select({ email: profiles.email }).from(profiles)
            ).map((x) => x.email),
            userEmails = (
              await db
                .select({ email: users.email })
                .from(users)
                .where(eq(users.active, true))
            ).map((x) => x.email);
          for (const email of [
            ...new Set([ADMIN_EMAIL, ...profileEmails, ...userEmails]),
          ])
            await db
              .insert(notifications)
              .values({
                userEmail: email,
                notificationKey: `opportunity-${encodeURIComponent(item!.url).slice(-120)}`,
                title: "Nova oportunidade confirmada",
                message: `${item!.title} — inscrições até ${item!.deadline}.`,
                url: item!.url,
                read: false,
                createdAt: new Date().toISOString(),
              })
              .onConflictDoNothing();
        }
      }
    } catch (e) {
      errors.push(
        `${source.name}: ${e instanceof Error ? e.message : "falha"}`,
      );
    }
  }
  const openRows = await db
    .select()
    .from(opportunities)
    .where(
      and(
        eq(opportunities.active, true),
        gte(opportunities.deadlineIso, new Date().toISOString()),
      ),
    );
  if (newItems.length > 0 && openRows.length > 2) {
    const optedIn = await db
      .select({ email: profiles.email })
      .from(profiles)
      .where(eq(profiles.emailAlerts, true));
    const activeUsers = new Set(
      (
        await db
          .select({ email: users.email })
          .from(users)
          .where(eq(users.active, true))
      ).map((user) => user.email),
    );
    const digest = emailDigest(newItems, openRows.length);
    for (const recipient of optedIn.filter((profile) =>
      activeUsers.has(profile.email),
    ))
      await db
        .insert(emailOutbox)
        .values({
          recipientEmail: recipient.email,
          eventKey: `scan-${run.id}`,
          ...digest,
          status: "pending",
          createdAt: new Date().toISOString(),
          error: "",
        })
        .onConflictDoNothing();
  }
  await sendQueuedEmails(db);
  await db
    .update(scanRuns)
    .set({
      finishedAt: new Date().toISOString(),
      status: errors.length === sources.length ? "failed" : "completed",
      sourcesChecked: sources.length,
      candidatesChecked: checked,
      openFound: found,
      error: errors.join(" | ").slice(0, 1200),
    })
    .where(eq(scanRuns.id, run.id));
}
function toClient(row: typeof opportunities.$inferSelect) {
  return {
    ...row,
    docs: JSON.parse(row.docs),
    end: row.deadline,
    days: Math.max(
      0,
      Math.ceil((new Date(row.deadlineIso).getTime() - Date.now()) / 86400000),
    ),
  };
}
export async function GET(request: Request) {
  const db = getDb(),
    url = new URL(request.url);
  if (url.searchParams.get("refresh") === "1") {
    const expected = process.env.CRON_SECRET;
    const received = request.headers.get("authorization");
    if (!expected || received !== `Bearer ${expected}`)
      return Response.json({ error: "Não autorizado." }, { status: 401 });
  }
  const [last] = await db
    .select()
    .from(scanRuns)
    .orderBy(desc(scanRuns.id))
    .limit(1);
  const stale =
    !last?.finishedAt ||
    Date.now() - new Date(last.finishedAt).getTime() > 10 * 60 * 60 * 1000;
  if (
    url.searchParams.get("refresh") === "1" &&
    (stale || url.searchParams.get("force") === "1")
  )
    await runScan();
  const rows = await db
    .select()
    .from(opportunities)
    .where(
      and(
        eq(opportunities.active, true),
        gte(opportunities.deadlineIso, new Date().toISOString()),
      ),
    )
    .orderBy(opportunities.deadlineIso);
  const [latest] = await db
    .select()
    .from(scanRuns)
    .orderBy(desc(scanRuns.id))
    .limit(1);
  return Response.json({
    opportunities: rows.map(toClient),
    scan: {
      lastRun: latest?.finishedAt || null,
      status: latest?.status || "never",
      sourcesChecked: latest?.sourcesChecked || 0,
      candidatesChecked: latest?.candidatesChecked || 0,
      openFound: latest?.openFound || 0,
    },
  });
}
