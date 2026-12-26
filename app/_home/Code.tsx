import s from "./home.module.css";
import { tokenize } from "./snippets";

export function Code({ code, visible }: { code: string; visible?: number }) {
  return tokenize(code, visible).map((token, i) => (
    <span key={i} className={token.type && s[token.type]}>
      {token.text}
    </span>
  ));
}
