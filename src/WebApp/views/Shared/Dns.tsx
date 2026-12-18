// Componente comune pentru afisarea datelor DNS in tema "DNS Matrix"

// Culoarea fiecarui tip de inregistrare: cyan (adrese), galben (alias / text), magenta (mail / delegare)
const TONE: Record<string, 'cyan' | 'yellow' | 'magenta'> = {
  A: 'cyan', AAAA: 'cyan', CNAME: 'yellow', TXT: 'yellow', MX: 'magenta', NS: 'magenta',
};

// Rolul afisat langa tip, ex. "A // ROOT", "MX // MAIL"
const ROLE: Record<string, string> = {
  A: 'IPV4', AAAA: 'IPV6', CNAME: 'ALIAS', MX: 'MAIL', TXT: 'TEXT', NS: 'DELEGARE',
};

export function toneOf(recordType: string): 'cyan' | 'yellow' | 'magenta' {
  return TONE[recordType] ?? 'cyan';
}

export function roleOf(recordType: string, hostName: string): string {
  if (recordType === 'TXT' && hostName.includes('_domainkey')) return 'DKIM';
  if (hostName === '@' && (recordType === 'A' || recordType === 'AAAA')) return 'ROOT';
  return ROLE[recordType] ?? recordType;
}

// Eticheta colorata cu tipul inregistrarii, ex. [A // ROOT]
export function TypeTag({ recordType, hostName }: { recordType: string; hostName?: string }) {
  return (
    <span className={`tag tag-${toneOf(recordType)}`}>
      {hostName === undefined ? recordType : `${recordType} // ${roleOf(recordType, hostName)}`}
    </span>
  );
}

// Starea zonei, afisata ca in consola: ONLINE / PENDING / SUSPENDED
const STATUS: Record<string, { text: string; tone: string }> = {
  active: { text: 'ONLINE', tone: 'cyan' },
  pending: { text: 'PENDING', tone: 'yellow' },
  suspended: { text: 'SUSPENDED', tone: 'magenta' },
};

export function StatusText({ status, dnssec }: { status: string; dnssec?: boolean }) {
  const s = STATUS[status] ?? { text: status.toUpperCase(), tone: 'yellow' };
  return (
    <span className={`status status-${s.tone}`}>
      {s.text}{dnssec ? ' // DNSSEC' : ''}
    </span>
  );
}
