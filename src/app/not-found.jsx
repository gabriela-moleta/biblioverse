import Link from "next/link";
import styles from "./not-found.module.css";

export default function NotFound(){
  return (
    <div className={styles.wrapper}>
      <h1>404</h1>
      <p>Página não encontrada.</p>
      <Link href="/" className={styles.homeLink}>Voltar para Home</Link>
    </div>
  );
}
