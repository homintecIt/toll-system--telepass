# Système de Péage et Télépéage

Un système complet de gestion de péage avec deux applications distinctes : une interface caissier pour les opérateurs de voie et une application admin pour la supervision et la gestion.

## 🚀 Fonctionnalités

### 📱 Application Voie (Caissier)
- **Authentification sécurisée** avec vérification de vacation active
- **Mode Automatique** : Détection automatique du véhicule avec validation
- **Mode Manuel** : Sélection manuelle de la catégorie de véhicule
- **Interface plein écran** optimisée pour les bornes de péage
- **Affichage temps réel** de la recette et nombre de passages
- **Historique des transactions** avec recherche
- **Statistiques de vacation** par catégorie et mode de paiement
- **Support multi-paiement** : Espèces, Carte, Électronique, Abonnement

### 🖥️ Application Admin
- **Dashboard temps réel** avec supervision de toutes les voies
- **Gestion des voies** : CRUD complet (création, modification, suppression)
- **Gestion des catégories de véhicules** avec tarification
- **Gestion des caissiers** et leurs informations
- **Gestion des utilisateurs** avec rôles (Admin, Superviseur, Caissier)
- **Gestion des vacations** : Création, consultation, clôture
- **Types de vacations** : Configuration des horaires (Matin, Après-midi, Nuit)
- **Rapports détaillés** : Par caissier, vacation, période, catégorie
- **Coupons de vacation** : Génération de reçus
- **Reddition percepteur** : Réconciliation recette système vs déclarée

## 🏗️ Architecture

```
src/
├── app/                          # Pages Next.js App Router
│   ├── page.tsx                  # Page d'accueil avec sélection d'app
│   ├── lane/                     # Application Voie
│   │   ├── login/                # Connexion caissier
│   │   ├── booth/                # Interface de péage
│   │   ├── history/              # Historique transactions
│   │   ├── stats/                # Statistiques vacation
│   │   └── no-vacation/          # Page vacation requise
│   └── admin/                    # Application Admin
│       ├── page.tsx              # Dashboard principal
│       ├── login/                # Connexion admin
│       ├── lanes/                # Gestion voies
│       ├── categories/           # Gestion catégories
│       ├── cashiers/             # Gestion caissiers
│       ├── users/                # Gestion utilisateurs
│       ├── vacations/            # Gestion vacations
│       ├── vacation-types/       # Types de vacations
│       ├── reports/              # Rapports et statistiques
│       └── settings/             # Paramètres
├── components/
│   ├── guards/                   # Protection de routes
│   │   └── ProtectedRoute.tsx   # Guard avec rôles
│   ├── ui/                       # Composants Shadcn/UI
│   └── ThemeToggle.tsx           # Bouton dark mode
├── contexts/
│   └── AuthContext.tsx           # Contexte d'authentification
├── services/
│   ├── authService.ts            # Service d'authentification
│   ├── apiService.ts             # Services API (CRUD)
│   └── mockData.ts               # Données de démonstration
└── types/
    └── index.ts                  # Types TypeScript

```

## 🎨 Technologies

- **Next.js 15** - Framework React avec App Router
- **TypeScript** - Typage statique
- **Tailwind CSS** - Styling utility-first
- **Shadcn/UI** - Composants UI modernes
- **Lucide React** - Icônes
- **Sonner** - Notifications toast
- **Context API** - Gestion d'état global

## 🔐 Authentification & Rôles

### Comptes de Démonstration

| Utilisateur | Username | Password | Rôle | Description |
|------------|----------|----------|------|-------------|
| Admin | admin | admin | Admin | Accès complet système |
| Superviseur | supervisor1 | supervisor1 | Superviseur | Supervision et rapports |
| Caissier 1 | cashier1 | cashier1 | Caissier | Opérateur voie |
| Caissier 2 | cashier2 | cashier2 | Caissier | Opérateur voie |
| Caissier 3 | cashier3 | cashier3 | Caissier | Opérateur voie |

### Permissions par Rôle

**Admin** :
- Tous les accès
- Gestion utilisateurs
- Configuration système
- Tous les rapports

**Superviseur** :
- Visualisation dashboard
- Gestion vacations
- Approbation redditions
- Rapports et statistiques
- Pas de modification utilisateurs

**Caissier** :
- Accès poste de péage uniquement
- Traitement transactions
- Consultation vacation active
- Statistiques personnelles

## 📊 Données Mock

Le système inclut des données de démonstration :
- **5 utilisateurs** (1 admin, 1 superviseur, 3 caissiers)
- **5 voies** avec différents statuts et types
- **5 catégories de véhicules** avec tarifs
- **3 types de vacations** (Matin, Après-midi, Nuit)
- **2 vacations actives** en cours
- **100 transactions** générées aléatoirement

## 🚦 Flux d'Utilisation

### Pour un Caissier

1. **Connexion** sur `/lane/login`
2. **Vérification vacation active** (redirection si aucune)
3. **Sélection mode** (Automatique/Manuel)
4. **Traitement véhicules** :
   - Mode Auto : Validation catégorie détectée
   - Mode Manuel : Sélection catégorie
5. **Validation paiement** et impression ticket
6. **Suivi recette** en temps réel
7. **Consultation historique** et statistiques

### Pour un Admin/Superviseur

1. **Connexion** sur `/admin/login`
2. **Visualisation dashboard** temps réel :
   - Recette journalière
   - Transactions en cours
   - Statut voies actives
   - Vacations en cours
3. **Gestion** :
   - Configuration voies et catégories
   - Création/clôture vacations
   - Gestion personnel
4. **Rapports** :
   - Génération rapports caissiers
   - Coupons vacation
   - Reddition percepteur

## 🎯 Caractéristiques Techniques

### Responsive Design
- Adapté mobile, tablette, desktop
- Interface booth optimisée plein écran
- Grilles adaptatives

### Dark Mode
- Support mode sombre complet
- Persistance préférence utilisateur
- Toggle accessible partout

### Real-time Updates
- Simulation temps réel (polling 5s)
- Actualisation automatique dashboard
- Compteurs live recette/transactions

### Protection Routes
- Guards basés sur rôles
- Redirection automatique selon profil
- Gestion sessions localStorage

### UX/UI
- Feedback visuel (loading, success, error)
- Notifications toast (Sonner)
- Badges statut colorés
- Cartes interactives hover

## 🔧 Configuration

### Variables d'Environnement
Aucune requise pour la démo (données mock).

Pour production :
```env
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key
API_URL=https://api.example.com
```

## 📝 Modèle de Données

### Entités Principales

- **User** : Utilisateurs système
- **Cashier** : Caissiers (liés aux users)
- **Lane** : Voies de péage
- **VehicleCategory** : Catégories tarifaires
- **Transaction** : Passages véhicules
- **Vacation** : Périodes de travail caissier
- **VacationType** : Types de vacations horaires
- **Settlement** : Redditions percepteur

### Relations

```
User 1--1 Cashier
Lane 1--N Transaction
Lane 1--N Vacation
Cashier 1--N Vacation
Cashier 1--N Transaction
VehicleCategory 1--N Transaction
VacationType 1--N Vacation
Vacation 1--N Transaction
```

## 🚀 Démarrage

```bash
# Installation dépendances
npm install

# Lancement développement
npm run dev

# Build production
npm run build

# Démarrage production
npm start
```

Ouvrir [http://localhost:3000](http://localhost:3000)

## 📱 Routes Principales

### Public
- `/` - Page d'accueil

### Lane App (Caissier)
- `/lane/login` - Connexion
- `/lane/booth` - Poste de péage
- `/lane/history` - Historique
- `/lane/stats` - Statistiques
- `/lane/no-vacation` - Vacation requise

### Admin App
- `/admin/login` - Connexion admin
- `/admin` - Dashboard
- `/admin/lanes` - Gestion voies
- `/admin/categories` - Catégories véhicules
- `/admin/cashiers` - Gestion caissiers
- `/admin/users` - Gestion utilisateurs
- `/admin/vacations` - Gestion vacations
- `/admin/vacation-types` - Types vacations
- `/admin/reports` - Rapports
- `/admin/settings` - Paramètres

## 🎨 Personnalisation

### Thème
Modifier `src/app/globals.css` pour ajuster :
- Couleurs (oklch)
- Rayons border
- Espacements

### Composants
Tous les composants Shadcn/UI sont dans `src/components/ui/` et personnalisables.

## 🔮 Évolutions Futures

- [ ] Intégration base de données réelle (PostgreSQL)
- [ ] API REST backend
- [ ] WebSocket temps réel
- [ ] Génération PDF rapports/tickets
- [ ] Reconnaissance plaque d'immatriculation
- [ ] Détection automatique catégorie (IA)
- [ ] Module télépéage badge
- [ ] Intégration paiement TPE
- [ ] Module comptabilité avancé
- [ ] Application mobile superviseur
- [ ] Alertes SMS/Email
- [ ] Export Excel/CSV rapports
- [ ] Multi-langue (i18n)
- [ ] Audit trail complet

## 📄 Licence

Système de démonstration - Tous droits réservés

---

**Développé avec ❤️ pour la gestion moderne des péages**
