import s from "./home.module.css";

export function Contributors({ people }: { people: string[] }) {
  return (
    <ul className={s.people} aria-label="Contributors">
      {people.map((name) => (
        <li key={name}>
          <a href={`https://github.com/${name}`} target="_blank" rel="noopener noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element -- small avatars, already resized by GitHub */}
            <img src={`https://github.com/${name}.png?size=96`} width={44} height={44} alt="" loading="lazy" />
            <span>{name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
