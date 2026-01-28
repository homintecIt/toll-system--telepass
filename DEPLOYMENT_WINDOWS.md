# 🪟 Guide de Déploiement sur Windows

Documentation complète pour installer et déployer le Système de Péage et Télépéage sur un PC Windows.

---

## 📋 Table des Matières

1. [Prérequis](#prérequis)
2. [Installation des Outils](#installation-des-outils)
3. [Configuration du Projet](#configuration-du-projet)
4. [Déploiement en Développement](#déploiement-en-développement)
5. [Déploiement en Production](#déploiement-en-production)
6. [Déploiement avec Docker](#déploiement-avec-docker)
7. [Dépannage](#dépannage)
8. [Configuration Réseau](#configuration-réseau)

---

## 🔧 Prérequis

### Configuration Minimale

- **OS** : Windows 10 (64-bit) ou Windows 11
- **RAM** : 4 GB minimum (8 GB recommandé)
- **Espace Disque** : 2 GB minimum
- **Processeur** : Intel Core i3 ou équivalent
- **Connexion Internet** : Requise pour l'installation

### Configuration Recommandée pour Production

- **OS** : Windows 10/11 Pro (64-bit)
- **RAM** : 8 GB ou plus
- **Espace Disque** : 10 GB ou plus
- **Processeur** : Intel Core i5 ou supérieur
- **SSD** : Recommandé pour de meilleures performances

---

## 📦 Installation des Outils

### 1. Installation de Node.js

Node.js est requis pour exécuter l'application Next.js.

#### Étapes :

1. **Télécharger Node.js**
   - Visitez : https://nodejs.org/
   - Téléchargez la version **LTS** (Long Term Support) - Version 20.x recommandée
   - Choisissez l'installateur Windows (`.msi`)

2. **Installer Node.js**
   - Double-cliquez sur le fichier téléchargé
   - Suivez l'assistant d'installation
   - ✅ Cochez "Automatically install the necessary tools"
   - Cliquez sur "Next" puis "Install"
   - Attendez la fin de l'installation

3. **Vérifier l'installation**
   - Ouvrez **PowerShell** ou **Invite de commandes (CMD)**
   - Tapez les commandes suivantes :
   ```powershell
   node --version
   # Devrait afficher : v20.x.x
   
   npm --version
   # Devrait afficher : 10.x.x ou supérieur
   ```

### 2. Installation de Git (Optionnel mais recommandé)

Git permet de cloner le projet et gérer les versions.

#### Étapes :

1. **Télécharger Git**
   - Visitez : https://git-scm.com/download/win
   - Téléchargez la version 64-bit pour Windows

2. **Installer Git**
   - Lancez l'installateur
   - Utilisez les options par défaut
   - Important : Sélectionnez "Git from the command line and also from 3rd-party software"

3. **Vérifier l'installation**
   ```powershell
   git --version
   # Devrait afficher : git version 2.x.x
   ```

### 3. Installation d'un Éditeur de Code (Optionnel)

**Visual Studio Code** est recommandé pour éditer le code.

- Téléchargez depuis : https://code.visualstudio.com/
- Installez avec les options par défaut

---

## 🚀 Configuration du Projet

### Méthode 1 : Téléchargement Direct

1. **Télécharger le projet**
   - Téléchargez le fichier ZIP du projet
   - Extrayez-le dans un dossier (ex: `C:\toll-system`)

2. **Ouvrir PowerShell dans le dossier**
   - Naviguez vers le dossier du projet
   - Maintenez `Shift` + Clic droit dans le dossier
   - Sélectionnez "Ouvrir PowerShell ici" ou "Ouvrir dans Terminal"

### Méthode 2 : Clonage avec Git

```powershell
# Naviguez vers le dossier où vous voulez installer le projet
cd C:\

# Clonez le projet (remplacez par votre URL)
git clone <URL_DU_DEPOT> toll-system

# Entrez dans le dossier
cd toll-system
```

### Installation des Dépendances

Une fois dans le dossier du projet :

```powershell
# Mettre à jour npm (recommandé)
npm install -g npm@latest

# Installer toutes les dépendances du projet
npm install --legacy-peer-deps
```

⏱️ **Temps d'installation** : 5-10 minutes selon votre connexion Internet

**Note** : L'option `--legacy-peer-deps` est nécessaire pour résoudre certains conflits de dépendances.

---

## 💻 Déploiement en Développement

Le mode développement est idéal pour tester l'application localement.

### Démarrage du Serveur de Développement

```powershell
# Dans le dossier du projet
npm run dev
```

### Résultat Attendu

```
▲ Next.js 16.0.3
- Local:        http://localhost:3000
- Network:      http://192.168.x.x:3000

✓ Ready in 2.5s
```

### Accès à l'Application

1. **Sur le même PC** :
   - Ouvrez votre navigateur (Chrome, Edge, Firefox)
   - Accédez à : http://localhost:3000

2. **Depuis un autre PC sur le réseau local** :
   - Utilisez l'adresse réseau affichée : http://192.168.x.x:3000
   - Remplacez par l'IP affichée dans votre terminal

### Arrêt du Serveur

- Appuyez sur `Ctrl + C` dans le terminal
- Confirmez avec `O` (Oui) si demandé

---

## 🏭 Déploiement en Production

Le mode production optimise l'application pour de meilleures performances.

### Étape 1 : Build de l'Application

```powershell
# Créer une version optimisée
npm run build
```

⏱️ **Temps de build** : 2-5 minutes

### Étape 2 : Démarrage en Production

```powershell
# Démarrer le serveur de production
npm start
```

### Résultat

```
▲ Next.js 16.0.3
- Local:        http://localhost:3000
- Network:      http://192.168.x.x:3000

✓ Ready in 500ms
```

### Maintenir le Serveur Actif

#### Option 1 : PM2 (Recommandé)

PM2 permet de maintenir l'application en arrière-plan.

```powershell
# Installer PM2 globalement
npm install -g pm2

# Démarrer l'application avec PM2
pm2 start npm --name "toll-system" -- start

# Vérifier le statut
pm2 status

# Voir les logs
pm2 logs toll-system

# Redémarrer
pm2 restart toll-system

# Arrêter
pm2 stop toll-system

# Supprimer
pm2 delete toll-system
```

#### Option 2 : Tâche Planifiée Windows

1. Créez un fichier `start-toll-system.bat` :
   ```batch
   @echo off
   cd C:\toll-system
   npm start
   ```

2. Ouvrez le **Planificateur de tâches** Windows
3. Créez une nouvelle tâche qui exécute ce fichier au démarrage

#### Option 3 : NSSM (Non-Sucking Service Manager)

Transforme l'application en service Windows.

```powershell
# Télécharger NSSM depuis : https://nssm.cc/download
# Extraire et naviguer vers le dossier

# Installer le service
.\nssm.exe install TollSystem "C:\Program Files\nodejs\npm.cmd" "start"
.\nssm.exe set TollSystem AppDirectory "C:\toll-system"

# Démarrer le service
.\nssm.exe start TollSystem

# Arrêter le service
.\nssm.exe stop TollSystem
```

---

## 🐳 Déploiement avec Docker

Docker permet une installation isolée et portable.

### Installation de Docker Desktop

1. **Télécharger Docker Desktop**
   - Visitez : https://www.docker.com/products/docker-desktop/
   - Téléchargez pour Windows

2. **Installer Docker Desktop**
   - Lancez l'installateur
   - Suivez les instructions
   - Redémarrez votre PC si demandé

3. **Vérifier l'installation**
   ```powershell
   docker --version
   # Docker version 24.x.x
   
   docker-compose --version
   # Docker Compose version v2.x.x
   ```

### Déploiement avec Docker Compose

```powershell
# Dans le dossier du projet

# Construire et démarrer les conteneurs
docker-compose up -d

# Vérifier les conteneurs en cours d'exécution
docker-compose ps

# Voir les logs
docker-compose logs -f

# Arrêter les conteneurs
docker-compose down
```

### Déploiement Docker Manuel

```powershell
# Construire l'image
docker build -t toll-system .

# Démarrer le conteneur
docker run -d -p 3000:3000 --name toll-system-app toll-system

# Vérifier le statut
docker ps

# Voir les logs
docker logs toll-system-app

# Arrêter le conteneur
docker stop toll-system-app

# Supprimer le conteneur
docker rm toll-system-app
```

---

## 🌐 Configuration Réseau

### Accès depuis d'autres Postes

#### 1. Trouver l'Adresse IP de votre PC

```powershell
ipconfig
```

Cherchez l'adresse IPv4 (ex: `192.168.1.100`)

#### 2. Configurer le Pare-feu Windows

**Méthode Graphique** :

1. Ouvrez **Panneau de configuration** > **Pare-feu Windows Defender**
2. Cliquez sur **Paramètres avancés**
3. Sélectionnez **Règles de trafic entrant**
4. Cliquez sur **Nouvelle règle...**
5. Sélectionnez **Port** > Suivant
6. Sélectionnez **TCP** et spécifiez le port **3000**
7. Sélectionnez **Autoriser la connexion**
8. Appliquez à tous les profils
9. Nommez la règle "Toll System"

**Méthode PowerShell (Administrateur)** :

```powershell
# Ouvrir PowerShell en tant qu'administrateur
New-NetFirewallRule -DisplayName "Toll System" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow
```

#### 3. Accès depuis un Autre PC

Sur un autre ordinateur du réseau :
- Ouvrez un navigateur
- Accédez à : `http://192.168.1.100:3000` (remplacez par votre IP)

### Configuration pour Internet (Production)

Pour rendre l'application accessible depuis Internet, vous avez plusieurs options :

#### Option 1 : Redirection de Port (Port Forwarding)

1. Accédez à l'interface de votre routeur (généralement `192.168.1.1`)
2. Trouvez la section "Port Forwarding" ou "NAT"
3. Créez une règle :
   - Port externe : 80 ou 3000
   - Port interne : 3000
   - IP : Adresse IP de votre PC
   - Protocole : TCP

#### Option 2 : Service Cloud

Déployez sur un service cloud comme :
- **Vercel** (gratuit pour Next.js) : https://vercel.com
- **Netlify** : https://netlify.com
- **Railway** : https://railway.app
- **Render** : https://render.com

---

## 🔍 Dépannage

### Problème : "npm n'est pas reconnu"

**Solution** :
1. Redémarrez votre terminal/PowerShell
2. Vérifiez que Node.js est bien installé
3. Ajoutez Node.js au PATH :
   - Panneau de configuration > Système > Paramètres système avancés
   - Variables d'environnement
   - Ajoutez `C:\Program Files\nodejs\` au PATH

### Problème : Erreur "EADDRINUSE" (Port déjà utilisé)

**Solution** :
```powershell
# Trouver le processus utilisant le port 3000
netstat -ano | findstr :3000

# Tuer le processus (remplacez PID par le numéro affiché)
taskkill /PID <PID> /F

# Ou utilisez un autre port
$env:PORT=3001; npm run dev
```

### Problème : Erreurs lors de "npm install"

**Solutions** :
```powershell
# Nettoyer le cache npm
npm cache clean --force

# Supprimer node_modules et package-lock.json
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json

# Réinstaller
npm install --legacy-peer-deps
```

### Problème : Page blanche ou erreurs 404

**Solutions** :
1. Vérifiez que le build s'est terminé sans erreur
2. Supprimez le dossier `.next` et rebuilder :
   ```powershell
   Remove-Item -Recurse -Force .next
   npm run build
   npm start
   ```

### Problème : Performances lentes

**Solutions** :
1. Utilisez le mode production (pas dev)
2. Fermez les applications inutiles
3. Vérifiez l'utilisation CPU/RAM dans le Gestionnaire des tâches
4. Utilisez un SSD si possible

### Problème : Impossible d'accéder depuis un autre PC

**Solutions** :
1. Vérifiez que les deux PC sont sur le même réseau
2. Désactivez temporairement le pare-feu pour tester
3. Utilisez l'IP réseau (pas localhost)
4. Vérifiez que le serveur est bien démarré

---

## 📊 Comptes de Test

Une fois l'application démarrée, utilisez ces comptes pour vous connecter :

### Interface Admin (`/admin/login`)

| Utilisateur | Username | Password | Rôle |
|------------|----------|----------|------|
| Admin | `admin` | `admin` | Administrateur |
| Superviseur | `supervisor1` | `supervisor1` | Superviseur |

### Interface Caissier (`/lane/login`)

| Utilisateur | Username | Password |
|------------|----------|----------|
| Caissier 1 | `cashier1` | `cashier1` |
| Caissier 2 | `cashier2` | `cashier2` |
| Caissier 3 | `cashier3` | `cashier3` |

---

## 🔐 Sécurité en Production

### Recommandations

1. **Changez les mots de passe par défaut**
   - Modifiez les comptes dans `src/services/mockData.ts`

2. **Utilisez HTTPS**
   - Configurez un certificat SSL
   - Utilisez un reverse proxy (Nginx, Caddy)

3. **Limitez l'accès réseau**
   - Configurez le pare-feu correctement
   - Utilisez un VPN pour l'accès distant

4. **Sauvegardez régulièrement**
   - Sauvegardez le dossier du projet
   - Exportez les données importantes

5. **Mettez à jour régulièrement**
   ```powershell
   npm update
   npm audit fix
   ```

---

## 📞 Support et Ressources

### Documentation Officielle

- **Next.js** : https://nextjs.org/docs
- **Node.js** : https://nodejs.org/docs
- **Docker** : https://docs.docker.com/

### Commandes Utiles

```powershell
# Vérifier les versions
node --version
npm --version

# Mettre à jour npm
npm install -g npm@latest

# Nettoyer le projet
npm run clean  # Si disponible
Remove-Item -Recurse -Force .next, node_modules

# Voir les processus Node.js
Get-Process node

# Tuer tous les processus Node.js
Get-Process node | Stop-Process -Force
```

---

## ✅ Checklist de Déploiement

### Développement
- [ ] Node.js installé (v20.x)
- [ ] Dépendances installées (`npm install`)
- [ ] Serveur de développement démarre (`npm run dev`)
- [ ] Application accessible sur http://localhost:3000
- [ ] Connexion avec les comptes de test fonctionne

### Production
- [ ] Build réussi (`npm run build`)
- [ ] Serveur de production démarre (`npm start`)
- [ ] PM2 ou service Windows configuré
- [ ] Pare-feu configuré
- [ ] Accessible depuis d'autres PC du réseau
- [ ] Mots de passe changés
- [ ] Sauvegardes configurées

---

## 🎯 Prochaines Étapes

Après un déploiement réussi :

1. **Testez toutes les fonctionnalités**
   - Interface caissier
   - Interface admin
   - Gestion des transactions
   - Génération de rapports

2. **Formez les utilisateurs**
   - Créez des guides utilisateur
   - Organisez des sessions de formation

3. **Configurez la maintenance**
   - Planifiez les sauvegardes
   - Configurez la surveillance
   - Établissez un plan de mise à jour

4. **Optimisez les performances**
   - Surveillez l'utilisation des ressources
   - Ajustez la configuration si nécessaire

---

**Développé avec ❤️ pour la gestion moderne des péages**

*Dernière mise à jour : Janvier 2026*
