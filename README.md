# 🚀 Terminal MAC Scanner - Client/Serveur

Un utilitaire Node.js distribué permettant de scanner l'adresse MAC d'une machine cliente et de l'envoyer à un serveur centralisé pour enregistrement dans un fichier Excel.

## 📂 Structure du Projet

- **Serveur (`dist/server.exe`)** : Reçoit les données, écrit dans Excel et ouvre le fichier.
- **Client (`dist/client.exe`)** : Scanne l'adresse MAC et l'envoie au serveur par IP.
- **Configuration** : Les paramètres (dernière IP, etc.) sont stockés localement dans des fichiers JSON masqués.

---

## 🛠️ Utilisation des Exécutables

### 1. Démarrer le Serveur
Sur l'ordinateur "Maître" :
1. Lancez **`dist/server.exe`**.
2. Notez l'adresse IP locale affichée par le serveur (ex: `192.168.1.XX`).
3. Laissez la fenêtre du serveur ouverte.

### 2. Scanner une machine
Sur chaque ordinateur à scanner :
1. Copiez et lancez **`dist/client.exe`**.
2. Saisissez l'adresse IP du serveur notée précédemment.
3. Le programme récupère l'adresse MAC et l'envoie instantanément.
4. Un message de succès s'affiche sur le serveur et le fichier Excel s'ouvre.

---

## 🏗️ Développement et Compilation

Si vous souhaitez modifier le code source ou recompiler les fichiers `.exe` :

### Prérequis
- Node.js (v20+)
- npm installé

### Installation
```powershell
npm install
```

### Lancement en mode dev
- Serveur : `node server.js`
- Client : `node client.js`

### Recompiler les exécutables
Pour mettre à jour les fichiers dans le dossier `dist/` :
```powershell
node build.js
```
*Note : Le script de build utilise `esbuild` pour le packaging et le système **SEA (Single Executable Application)** de Node.js.*

---

## ✨ Fonctionnalités
- ✅ **Scan automatique** : Détection de l'interface réseau active.
- ✅ **Persistance Excel** : Ajout de lignes sans écraser les données existantes.
- ✅ **Auto-Open** : Ouverture automatique du fichier Excel sur le serveur.
- ✅ **Mémoire IP** : Le client se souvient de la dernière IP serveur utilisée.
- ✅ **Robuste** : Nettoyage automatique des IP saisies (gestion auto du http://).

---
*Développé avec 🚀 par Antigravity.*
