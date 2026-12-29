import type { Role } from "../../api/types";

export default function RolePick({ role, onChange }: { role: Role; onChange: (r: Role) => void }) {
  const options = [
    { value: "DEVELOPER" as const, title: "Upload a product", text: "I want feedback" },
    { value: "REVIEWER" as const, title: "Review products", text: "I want to earn" },
  ];
  return (
    <fieldset className="role-pick">
      <legend>I want to</legend>
      {options.map((o) => (
        <label key={o.value} className={role === o.value ? "role on" : "role"}>
          <input type="radio" name="role" checked={role === o.value} onChange={() => onChange(o.value)} />
          <strong>{o.title}</strong>
          <span>{o.text}</span>
        </label>
      ))}
    </fieldset>
  );
}
