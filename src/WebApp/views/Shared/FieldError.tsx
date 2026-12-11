// Mesajul de eroare afisat sub un camp de formular (echivalentul @Html.ValidationMessageFor)
export function FieldError({ text }: { text: string | undefined }) {
  return text ? <span className="error">{text}</span> : null;
}
