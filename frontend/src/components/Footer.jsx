import { Briefcase } from "lucide-react";

// Les colonnes de liens du bas de page
const cols = [
  {
    title: "Candidats",
    items: ["Offres d’emploi", "Alternance", "Stages", "Créer un compte"],
  },
  {
    title: "Recruteurs",
    items: ["Publier une offre", "Espace recruteur", "Tarifs"],
  },
  { title: "JobBoard", items: ["À propos", "Contact", "Mentions légales"] },
];

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
        {/* Logo + phrase */}
        <div>
          <p className="flex items-center gap-2 text-lg font-extrabold text-white">
            <Briefcase size={20} className="text-accent" /> JobBoard
          </p>
          <p className="mt-3 text-sm">
            Projet Epitech T-WEB-501 – Code your way to your next job.
          </p>
        </div>

        {/* Une colonne par élément du tableau "cols" */}
        {cols.map((c) => (
          <div key={c.title}>
            <p className="mb-3 font-semibold text-white">{c.title}</p>
            <ul className="space-y-2 text-sm">
              {c.items.map((i) => (
                <li key={i}>
                  <a href="#" className="hover:text-white">
                    {i}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className="border-t border-slate-800 py-5 text-center text-xs">
        © {new Date().getFullYear()} JobBoard
      </p>
    </footer>
  );
}
