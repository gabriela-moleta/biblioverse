import styles from "../layout.module.css";

export default function Footer(){
  return (
    <footer className={styles.footer}>
      <p>Biblioverse © {new Date().getFullYear()} - Projeto educacional</p>
    </footer>
  );
}
