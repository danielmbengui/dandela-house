import HomePage from "@/components/home/HomePage";

/** Permet de régénérer l’accueil (dont l’ordre aléatoire de la galerie) régulièrement. */
export const revalidate = 60;

export default function Page() {
  return <HomePage />;
}
