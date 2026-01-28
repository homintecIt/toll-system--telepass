# 🐳 Guide de Déploiement Docker sur Windows

Documentation complète pour déployer le Système de Péage et Télépéage avec Docker sur Windows.

---

## 📋 Table des Matières

1. [Pourquoi Docker ?](#pourquoi-docker)
2. [Prérequis Système](#prérequis-système)
3. [Installation de Docker Desktop](#installation-de-docker-desktop)
4. [Configuration de Docker](#configuration-de-docker)
5. [Déploiement avec Docker Compose](#déploiement-avec-docker-compose)
6. [Déploiement Manuel avec Docker](#déploiement-manuel-avec-docker)
7. [Gestion des Conteneurs](#gestion-des-conteneurs)
8. [Configuration Avancée](#configuration-avancée)
9. [Dépannage Docker](#dépannage-docker)
10. [Commandes Utiles](#commandes-utiles)

---

## 🎯 Pourquoi Docker ?

### Avantages de Docker

- ✅ **Isolation complète** : L'application fonctionne dans son propre environnement
- ✅ **Portabilité** : Fonctionne de manière identique sur tous les systèmes
- ✅ **Facilité de déploiement** : Une seule commande pour tout installer
- ✅ **Pas de conflits** : Aucune interférence avec d'autres applications
- ✅ **Reproductibilité** : Même environnement en développement et production
- ✅ **Mise à jour simplifiée** : Reconstruire et redéployer facilement

### Cas d'Usage Idéaux

- Déploiement sur plusieurs machines
- Environnement de production stable
- Isolation des dépendances
- Déploiement rapide et répétable

---

## 💻 Prérequis Système

### Configuration Minimale

- **OS** : Windows 10 64-bit (version 2004 ou supérieure) ou Windows 11
- **RAM** : 4 GB minimum (8 GB recommandé)
- **Espace Disque** : 10 GB minimum
- **Processeur** : 64-bit avec support de virtualisation (Intel VT-x ou AMD-V)
- **WSL 2** : Windows Subsystem for Linux 2 (installé automatiquement)

### Vérification de la Virtualisation

1. **Ouvrir le Gestionnaire des tâches** (`Ctrl + Shift + Esc`)
2. Onglet **Performance**
3. Sélectionnez **CPU**
4. Vérifiez que **Virtualisation** est **Activée**

**Si désactivée** :
- Redémarrez le PC
- Entrez dans le BIOS (F2, F10, Del selon le fabricant)
- Activez Intel VT-x ou AMD-V
- Sauvegardez et redémarrez

---

## 📦 Installation de Docker Desktop

### Étape 1 : Téléchargement

1. Visitez : **https://www.docker.com/products/docker-desktop/**
2. Cliquez sur **Download for Windows**
3. Téléchargez **Docker Desktop Installer.exe**

### Étape 2 : Installation

1. **Lancez l'installateur** `Docker Desktop Installer.exe`
2. **Configuration recommandée** :
   - ✅ Cochez **"Use WSL 2 instead of Hyper-V"** (recommandé)
   - ✅ Cochez **"Add shortcut to desktop"**
3. Cliquez sur **OK** pour commencer l'installation
4. Attendez la fin de l'installation (5-10 minutes)
5. Cliquez sur **Close and restart** pour redémarrer votre PC

### Étape 3 : Premier Démarrage

1. **Lancez Docker Desktop** depuis le menu Démarrer ou le bureau
2. **Acceptez les conditions d'utilisation**
3. **Configuration initiale** :
   - Sélectionnez **"Use recommended settings"**
   - Cliquez sur **Finish**
4. Attendez que Docker démarre (icône Docker dans la barre des tâches)

### Étape 4 : Vérification de l'Installation

Ouvrez **PowerShell** ou **Invite de commandes** :

```powershell
# Vérifier la version de Docker
docker --version
# Résultat attendu : Docker version 24.x.x, build xxxxxxx

# Vérifier Docker Compose
docker-compose --version
# Résultat attendu : Docker Compose version v2.x.x

# Tester Docker avec un conteneur de test
docker run hello-world
# Devrait télécharger et exécuter un conteneur de test
```

**Si tout fonctionne**, vous verrez :
```
Hello from Docker!
This message shows that your installation appears to be working correctly.
```

---

## ⚙️ Configuration de Docker

### Configuration de Base

1. **Ouvrez Docker Desktop**
2. Cliquez sur l'icône **⚙️ Settings** (en haut à droite)

### Ressources Recommandées

**Onglet Resources > Advanced** :

```
CPUs: 2-4 (selon votre processeur)
Memory: 4 GB minimum (8 GB recommandé)
Swap: 1 GB
Disk image size: 60 GB
```

### WSL Integration

**Onglet Resources > WSL Integration** :

- ✅ Activez **"Enable integration with my default WSL distro"**
- ✅ Activez toutes les distributions WSL disponibles

### Démarrage Automatique

**Onglet General** :

- ✅ Cochez **"Start Docker Desktop when you log in"**
- ✅ Cochez **"Use Docker Compose V2"**

Cliquez sur **Apply & Restart**

---

## 🚀 Déploiement avec Docker Compose

Docker Compose permet de déployer l'application avec une seule commande.

### Fichiers Nécessaires

Le projet contient déjà :
- `Dockerfile` : Instructions pour construire l'image
- `docker-compose.yml` : Configuration du déploiement

### Étape 1 : Préparation

```powershell
# Ouvrez PowerShell
# Naviguez vers le dossier du projet
cd C:\toll-system

# Vérifiez que les fichiers existent
dir Dockerfile
dir docker-compose.yml
```

### Étape 2 : Construction et Démarrage

```powershell
# Construire et démarrer en une seule commande
docker-compose up -d
```

**Explication des options** :
- `up` : Démarre les services
- `-d` : Mode détaché (en arrière-plan)

**Première exécution** :
- ⏱️ Durée : 10-15 minutes
- Télécharge l'image Node.js
- Installe toutes les dépendances
- Construit l'application
- Démarre le conteneur

**Sorties attendues** :
```
[+] Building 450.2s (12/12) FINISHED
[+] Running 1/1
 ✔ Container nextjs-app  Started
```

### Étape 3 : Vérification

```powershell
# Vérifier que le conteneur fonctionne
docker-compose ps
```

**Résultat attendu** :
```
NAME         IMAGE              STATUS         PORTS
nextjs-app   toll-system-web    Up 2 minutes   0.0.0.0:3000->3000/tcp
```

### Étape 4 : Accès à l'Application

Ouvrez votre navigateur et accédez à :
- **Local** : http://localhost:3000
- **Réseau** : http://[VOTRE_IP]:3000

### Étape 5 : Voir les Logs

```powershell
# Voir les logs en temps réel
docker-compose logs -f

# Voir les dernières 100 lignes
docker-compose logs --tail=100

# Voir les logs d'un service spécifique
docker-compose logs -f web
```

**Pour quitter les logs** : Appuyez sur `Ctrl + C`

### Arrêt de l'Application

```powershell
# Arrêter les conteneurs (conserve les données)
docker-compose stop

# Arrêter et supprimer les conteneurs
docker-compose down

# Arrêter et supprimer tout (conteneurs + volumes + images)
docker-compose down -v --rmi all
```

---

## 🔧 Déploiement Manuel avec Docker

Alternative sans Docker Compose pour plus de contrôle.

### Étape 1 : Construction de l'Image

```powershell
# Construire l'image Docker
docker build -t toll-system:latest .
```

**Options** :
- `-t toll-system:latest` : Nom et tag de l'image
- `.` : Utilise le Dockerfile du dossier courant

⏱️ **Durée** : 10-15 minutes (première fois)

### Étape 2 : Vérification de l'Image

```powershell
# Lister les images
docker images

# Devrait afficher :
# REPOSITORY     TAG       IMAGE ID       CREATED         SIZE
# toll-system    latest    abc123def456   2 minutes ago   1.2GB
```

### Étape 3 : Démarrage du Conteneur

```powershell
# Démarrer le conteneur
docker run -d `
  --name toll-system-app `
  -p 3000:3000 `
  --restart unless-stopped `
  toll-system:latest
```

**Explication des options** :
- `-d` : Mode détaché (arrière-plan)
- `--name toll-system-app` : Nom du conteneur
- `-p 3000:3000` : Mappage de port (hôte:conteneur)
- `--restart unless-stopped` : Redémarre automatiquement
- `toll-system:latest` : Image à utiliser

### Étape 4 : Vérification

```powershell
# Vérifier que le conteneur fonctionne
docker ps

# Voir les logs
docker logs toll-system-app

# Suivre les logs en temps réel
docker logs -f toll-system-app
```

### Gestion du Conteneur

```powershell
# Arrêter le conteneur
docker stop toll-system-app

# Démarrer le conteneur
docker start toll-system-app

# Redémarrer le conteneur
docker restart toll-system-app

# Supprimer le conteneur (doit être arrêté)
docker rm toll-system-app

# Forcer la suppression (même en cours d'exécution)
docker rm -f toll-system-app
```

---

## 🎛️ Gestion des Conteneurs

### Commandes de Base

```powershell
# Lister tous les conteneurs en cours d'exécution
docker ps

# Lister tous les conteneurs (même arrêtés)
docker ps -a

# Voir les statistiques en temps réel
docker stats

# Voir les statistiques d'un conteneur spécifique
docker stats toll-system-app

# Inspecter un conteneur
docker inspect toll-system-app

# Voir les processus dans un conteneur
docker top toll-system-app
```

### Accès au Conteneur

```powershell
# Ouvrir un shell dans le conteneur
docker exec -it toll-system-app sh

# Exécuter une commande dans le conteneur
docker exec toll-system-app ls -la

# Copier des fichiers depuis le conteneur
docker cp toll-system-app:/app/logs ./logs

# Copier des fichiers vers le conteneur
docker cp ./config.json toll-system-app:/app/config.json
```

### Nettoyage

```powershell
# Supprimer tous les conteneurs arrêtés
docker container prune

# Supprimer toutes les images non utilisées
docker image prune

# Supprimer tous les volumes non utilisés
docker volume prune

# Nettoyage complet (ATTENTION : supprime tout)
docker system prune -a --volumes
```

---

## 🔐 Configuration Avancée

### Variables d'Environnement

Créez un fichier `.env` à la racine du projet :

```env
# .env
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://user:password@host:5432/dbname
JWT_SECRET=votre-secret-tres-securise
API_URL=https://api.example.com
```

**Utilisation avec Docker Compose** :

Le fichier `docker-compose.yml` charge automatiquement le `.env` :

```yaml
services:
  web:
    build: .
    env_file:
      - .env
    ports:
      - "3000:3000"
```

**Utilisation avec Docker Run** :

```powershell
docker run -d `
  --name toll-system-app `
  --env-file .env `
  -p 3000:3000 `
  toll-system:latest
```

### Volumes Persistants

Pour conserver les données entre les redémarrages :

**Avec Docker Compose** :

```yaml
services:
  web:
    build: .
    volumes:
      - app-data:/app/data
      - ./logs:/app/logs
    ports:
      - "3000:3000"

volumes:
  app-data:
```

**Avec Docker Run** :

```powershell
docker run -d `
  --name toll-system-app `
  -v toll-data:/app/data `
  -v C:\toll-system\logs:/app/logs `
  -p 3000:3000 `
  toll-system:latest
```

### Réseau Personnalisé

```powershell
# Créer un réseau
docker network create toll-network

# Démarrer le conteneur sur ce réseau
docker run -d `
  --name toll-system-app `
  --network toll-network `
  -p 3000:3000 `
  toll-system:latest

# Lister les réseaux
docker network ls

# Inspecter un réseau
docker network inspect toll-network
```

### Limitation des Ressources

```powershell
# Limiter la mémoire et le CPU
docker run -d `
  --name toll-system-app `
  --memory="2g" `
  --cpus="2.0" `
  -p 3000:3000 `
  toll-system:latest
```

---

## 🔥 Configuration du Pare-feu Windows

### Méthode PowerShell (Administrateur)

```powershell
# Ouvrir PowerShell en tant qu'administrateur
# Clic droit sur PowerShell > Exécuter en tant qu'administrateur

# Autoriser le port 3000
New-NetFirewallRule `
  -DisplayName "Toll System Docker" `
  -Direction Inbound `
  -Protocol TCP `
  -LocalPort 3000 `
  -Action Allow `
  -Profile Any

# Vérifier la règle
Get-NetFirewallRule -DisplayName "Toll System Docker"
```

### Méthode Graphique

1. **Ouvrir le Pare-feu Windows**
   - Recherchez "Pare-feu" dans le menu Démarrer
   - Cliquez sur "Pare-feu Windows Defender avec fonctions avancées de sécurité"

2. **Créer une nouvelle règle**
   - Cliquez sur "Règles de trafic entrant"
   - Cliquez sur "Nouvelle règle..." dans le panneau de droite

3. **Configuration de la règle**
   - Type : **Port**
   - Protocole : **TCP**
   - Port : **3000**
   - Action : **Autoriser la connexion**
   - Profils : **Tous** (Domaine, Privé, Public)
   - Nom : **Toll System Docker**

---

## 🐛 Dépannage Docker

### Problème : Docker Desktop ne démarre pas

**Solutions** :

1. **Redémarrer le service Docker** :
   ```powershell
   # PowerShell en administrateur
   Restart-Service docker
   ```

2. **Vérifier WSL 2** :
   ```powershell
   wsl --list --verbose
   # Devrait afficher WSL 2
   
   # Si WSL 1, mettre à jour :
   wsl --set-default-version 2
   ```

3. **Réinstaller Docker Desktop** :
   - Désinstallez Docker Desktop
   - Supprimez `C:\ProgramData\Docker`
   - Réinstallez

### Problème : "Cannot connect to Docker daemon"

**Solutions** :

```powershell
# Vérifier que Docker Desktop est démarré
# Icône Docker dans la barre des tâches doit être visible

# Redémarrer Docker Desktop
# Clic droit sur l'icône > Restart

# Vérifier le service
Get-Service docker
```

### Problème : Erreur "port is already allocated"

**Solution** :

```powershell
# Trouver le processus utilisant le port 3000
netstat -ano | findstr :3000

# Tuer le processus (remplacez PID)
taskkill /PID <PID> /F

# Ou utiliser un autre port
docker run -d -p 3001:3000 toll-system:latest
```

### Problème : Build très lent

**Solutions** :

1. **Augmenter les ressources Docker** :
   - Docker Desktop > Settings > Resources
   - Augmentez CPU et Memory

2. **Utiliser le cache de build** :
   ```powershell
   # Build avec cache
   docker build -t toll-system:latest .
   
   # Build sans cache (si problème)
   docker build --no-cache -t toll-system:latest .
   ```

3. **Nettoyer Docker** :
   ```powershell
   docker system prune -a
   ```

### Problème : Conteneur s'arrête immédiatement

**Diagnostic** :

```powershell
# Voir les logs du conteneur
docker logs toll-system-app

# Voir les derniers logs
docker logs --tail 50 toll-system-app

# Inspecter le conteneur
docker inspect toll-system-app
```

### Problème : Impossible d'accéder à l'application

**Solutions** :

1. **Vérifier que le conteneur fonctionne** :
   ```powershell
   docker ps
   ```

2. **Vérifier les logs** :
   ```powershell
   docker logs toll-system-app
   ```

3. **Tester depuis le conteneur** :
   ```powershell
   docker exec toll-system-app curl http://localhost:3000
   ```

4. **Vérifier le mappage de port** :
   ```powershell
   docker port toll-system-app
   ```

### Problème : Erreur "no space left on device"

**Solution** :

```powershell
# Nettoyer les images et conteneurs inutilisés
docker system prune -a

# Augmenter l'espace disque Docker
# Docker Desktop > Settings > Resources > Disk image size
```

---

## 📊 Commandes Utiles

### Monitoring

```powershell
# Statistiques en temps réel
docker stats

# Utilisation du disque
docker system df

# Événements Docker en temps réel
docker events

# Informations système Docker
docker info
```

### Logs

```powershell
# Tous les logs
docker logs toll-system-app

# Dernières 100 lignes
docker logs --tail 100 toll-system-app

# Suivre les logs en temps réel
docker logs -f toll-system-app

# Logs avec timestamps
docker logs -t toll-system-app

# Logs depuis une date
docker logs --since 2024-01-28T10:00:00 toll-system-app
```

### Sauvegarde et Restauration

```powershell
# Sauvegarder une image
docker save -o toll-system-backup.tar toll-system:latest

# Restaurer une image
docker load -i toll-system-backup.tar

# Exporter un conteneur
docker export toll-system-app > toll-system-container.tar

# Importer un conteneur
docker import toll-system-container.tar toll-system:imported
```

### Mise à Jour

```powershell
# Reconstruire l'image
docker-compose build --no-cache

# Redéployer avec la nouvelle image
docker-compose up -d

# Ou en une commande
docker-compose up -d --build
```

---

## 🚀 Déploiement Multi-Environnements

### Développement

```yaml
# docker-compose.dev.yml
services:
  web:
    build: .
    ports:
      - "3000:3000"
    volumes:
      - .:/app
      - /app/node_modules
    environment:
      - NODE_ENV=development
    command: npm run dev
```

```powershell
docker-compose -f docker-compose.dev.yml up
```

### Production

```yaml
# docker-compose.prod.yml
services:
  web:
    build: .
    ports:
      - "80:3000"
    environment:
      - NODE_ENV=production
    restart: always
```

```powershell
docker-compose -f docker-compose.prod.yml up -d
```

---

## ✅ Checklist de Déploiement Docker

### Installation
- [ ] Windows 10/11 64-bit installé
- [ ] Virtualisation activée dans le BIOS
- [ ] Docker Desktop installé et démarré
- [ ] `docker --version` fonctionne
- [ ] Test `docker run hello-world` réussi

### Configuration
- [ ] Ressources Docker configurées (CPU, RAM)
- [ ] WSL 2 activé et configuré
- [ ] Pare-feu Windows configuré
- [ ] Fichier `.env` créé (si nécessaire)

### Déploiement
- [ ] Projet téléchargé/cloné
- [ ] Image Docker construite avec succès
- [ ] Conteneur démarré
- [ ] Application accessible sur http://localhost:3000
- [ ] Logs vérifiés (pas d'erreurs)
- [ ] Connexion avec comptes de test réussie

### Production
- [ ] Variables d'environnement configurées
- [ ] Volumes persistants configurés
- [ ] Redémarrage automatique activé
- [ ] Sauvegarde de l'image créée
- [ ] Documentation des procédures

---

## 🎓 Bonnes Pratiques

### Sécurité

1. **Ne pas exposer de ports inutiles**
2. **Utiliser des secrets pour les mots de passe**
3. **Mettre à jour régulièrement les images**
4. **Scanner les vulnérabilités** :
   ```powershell
   docker scan toll-system:latest
   ```

### Performance

1. **Utiliser des images légères** (alpine)
2. **Optimiser le Dockerfile** (multi-stage builds)
3. **Limiter les ressources** si nécessaire
4. **Nettoyer régulièrement** :
   ```powershell
   docker system prune -a
   ```

### Maintenance

1. **Sauvegarder régulièrement les images**
2. **Documenter les changements**
3. **Tester avant de déployer en production**
4. **Monitorer les logs et performances**

---

## 📞 Ressources Supplémentaires

### Documentation Officielle

- **Docker Desktop** : https://docs.docker.com/desktop/windows/
- **Docker Compose** : https://docs.docker.com/compose/
- **Dockerfile Reference** : https://docs.docker.com/engine/reference/builder/
- **WSL 2** : https://docs.microsoft.com/windows/wsl/

### Commandes de Référence Rapide

```powershell
# Images
docker images                    # Lister les images
docker build -t name .          # Construire une image
docker rmi image_id             # Supprimer une image

# Conteneurs
docker ps                       # Conteneurs actifs
docker ps -a                    # Tous les conteneurs
docker run -d -p 3000:3000 img  # Démarrer un conteneur
docker stop container_id        # Arrêter un conteneur
docker rm container_id          # Supprimer un conteneur

# Logs et Debug
docker logs container_id        # Voir les logs
docker exec -it container sh    # Shell interactif
docker inspect container_id     # Détails du conteneur

# Nettoyage
docker system prune -a          # Nettoyer tout
docker volume prune             # Nettoyer les volumes
```

---

## 🎯 Prochaines Étapes

Après un déploiement Docker réussi :

1. **Testez l'application complètement**
2. **Configurez les sauvegardes automatiques**
3. **Mettez en place un monitoring**
4. **Documentez votre configuration spécifique**
5. **Formez les utilisateurs**

---

**🐳 Déploiement Docker simplifié pour votre système de péage**

*Dernière mise à jour : Janvier 2026*
