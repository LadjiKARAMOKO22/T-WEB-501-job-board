import type { Offer } from "../types";

// Données de démonstration, utilisées tant que l'API ne répond pas
export const mockOffers: Offer[] = [
  {
    id: 1,
    title: "Administrateur Systèmes & Réseaux",
    company: "NovaTech",
    logo: "/logos/novatech.png",
    image: "/cities/paris.jpg",
    city: "Paris (75)",
    contractType: "ALT",
    salary: "1 400 € / mois",
    workingTime: "35h - rythme 1 sem. école / 3 sem. entreprise",
    createdAt: "2026-10-04",
    shortDescription:
      "Rejoignez l'équipe infra pour administrer un parc Linux/Windows et le réseau de 3 sites.",
    description:
      "Vous participerez à ladministration des serveurs Linux et Windows, à la gestion de l'Active Directory, au maintien du réseau (VLAN, firewall, VPN) et à l'automatisation des tâches avec Ansible. Profil : bac+3 en informatique, curiosité, rigueur.",
  },
  {
    id: 2,
    title: "Ingénieur DevOps Junior",
    company: "CloudLine",
    logo: "/logos/cloudline.png",
    image: "/cities/saint-denis.jpg",
    city: "Saint-Denis (93)",
    contractType: "CDI",
    salary: "42 000 - 48 000 € / an",
    workingTime: "35h - télétravail 2 j / sem.",
    createdAt: "2026-10-03",
    shortDescription:
      "Construisez et maintenez les pipelines CI/CD et l'infrastructure Kubernetes de nos produits.",
    description:
      "Mise en place de pipelines GitLab CI, conteneurisation Docker, déploiement sur Kubernetes, infrastructure as code avec Terraform, supervision Prometheus/Grafana. Une première expérience en Linux est indispensable.",
  },
  {
    id: 3,
    title: "Technicien Support IT N1/N2",
    company: "Helpline Services",
    logo: "/logos/helpline-services.png",
    image: "/cities/aubervilliers.jpg",
    city: "Aubervilliers (93)",
    contractType: "CDD",
    salary: "2 100 € brut / mois",
    workingTime: "35h - du lundi au vendredi",
    createdAt: "2026-10-02",
    shortDescription:
      "Assistez les utilisateurs au quotidien : incidents, postes de travail, comptes et accès.",
    description:
      "Prise en charge des tickets (GLPI), déploiement de postes, gestion des comptes Microsoft 365, diagnostic matériel et réseau de premier niveau. CDD de 6 mois renouvelable.",
  },
  {
    id: 4,
    title: "Stage - Cloud Engineer AWS",
    company: "Skyward",
    logo: "/logos/skyward.png",
    image: "/cities/paris.jpg",
    city: "Paris (75)",
    contractType: "STAGE",
    salary: "1 200 € / mois",
    workingTime: "6 mois - début janvier",
    createdAt: "2026-10-01",
    shortDescription:
      "Participez à la migration de nos services vers AWS et à leur automatisation.",
    description:
      "Vous travaillerez sur la migration d’applications vers AWS (EC2, S3, RDS, Lambda), l’écriture de modules Terraform et l’optimisation des coûts. Idéal pour un étudiant en Master cloud.",
  },
  {
    id: 5,
    title: "Développeur Full-Stack React / Node",
    company: "Bricks Studio",
    logo: "/logos/bricks-studio.png",
    image: "/cities/lyon.jpg",
    city: "Lyon (69)",
    contractType: "CDI",
    salary: "38 000 - 45 000 € / an",
    workingTime: "35h - hybride",
    createdAt: "2026-09-29",
    shortDescription:
      "Développez de nouvelles fonctionnalités sur notre plateforme SaaS en React et Express.",
    description:
      "Stack : React, Node.js/Express, MySQL, Docker. Vous participez aux revues de code, aux choix techniques et à la mise en production.",
  },
  {
    id: 6,
    title: "Administrateur Réseau - Alternance",
    company: "Metropolis Data",
    logo: "/logos/metropolis-data.png",
    image: "/cities/nanterre.jpg",
    city: "Nanterre (92)",
    contractType: "ALT",
    salary: "Selon grille légale",
    workingTime: "35h - 2 j école / 3 j entreprise",
    createdAt: "2026-09-28",
    shortDescription:
      "Supervision et évolution d'un réseau multi-sites (Cisco, Fortinet).",
    description:
      "Configuration de switchs et routeurs Cisco, gestion des firewalls Fortinet, supervision avec Zabbix, documentation de l'architecture réseau.",
  },
];
