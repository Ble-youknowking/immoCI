# 🇨🇮 PharmaCI — Guide de Déploiement Complet

> **Pharmacie en Ligne — Côte d'Ivoire**  
> Développé par **Issiaka Dev** · Tous droits réservés © 2025

---

## 📁 Structure du Projet

```
pharmaci/
├── index.html          ← Application principale (SPA)
├── manifest.json       ← PWA Manifest
├── sw.js               ← Service Worker (cache + offline)
├── .htaccess           ← Config Apache (HTTPS, cache, sécurité)
├── nginx.conf          ← Config Nginx alternative
├── README.md           ← Ce fichier
└── icons/              ← Icônes PWA (à générer)
    ├── icon-72.png
    ├── icon-96.png
    ├── icon-128.png
    ├── icon-144.png
    ├── icon-152.png
    ├── icon-192.png
    ├── icon-384.png
    └── icon-512.png
```

---

## ⚡ Déploiements Recommandés

### Option 1 — Netlify (Gratuit, le plus simple) ⭐

```bash
# 1. Créer un compte sur netlify.com
# 2. Glisser-déposer le dossier sur app.netlify.com/drop
# Ou via CLI:
npm install -g netlify-cli
netlify deploy --prod --dir .
```

**Configuration Netlify** — Créer `netlify.toml` :
```toml
[build]
  publish = "."

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/sw.js"
  [headers.values]
    Cache-Control = "no-cache"

[[headers]]
  for = "/*.html"
  [headers.values]
    Cache-Control = "no-store"

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "SAMEORIGIN"
    X-Content-Type-Options = "nosniff"
```

---

### Option 2 — Vercel (Gratuit, très rapide)

```bash
npm install -g vercel
vercel --prod
```

**Configuration Vercel** — Créer `vercel.json` :
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }],
  "headers": [
    {
      "source": "/sw.js",
      "headers": [{ "key": "Cache-Control", "value": "no-cache" }]
    }
  ]
}
```

---

### Option 3 — VPS Ubuntu (Production avancée)

```bash
# 1. Installer Nginx
sudo apt update && sudo apt install -y nginx certbot python3-certbot-nginx

# 2. Copier les fichiers
sudo mkdir -p /var/www/pharmaci
sudo cp -r ./* /var/www/pharmaci/
sudo chown -R www-data:www-data /var/www/pharmaci

# 3. Configurer Nginx
sudo cp nginx.conf /etc/nginx/sites-available/pharmaci
sudo ln -s /etc/nginx/sites-available/pharmaci /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# 4. SSL Let's Encrypt GRATUIT
sudo certbot --nginx -d pharmaci.ci -d www.pharmaci.ci

# 5. Renouvellement automatique
sudo crontab -e
# Ajouter: 0 12 * * * /usr/bin/certbot renew --quiet
```

---

### Option 4 — Hébergement cPanel / Apache (OVH, Hostinger, etc.)

```bash
# Via FTP (FileZilla) :
# Serveur:    ftp.pharmaci.ci
# Upload tous les fichiers dans : public_html/
# Le .htaccess est déjà configuré !

# Ou via SSH :
scp -r ./* user@server:/public_html/
```

---

## 🎯 Génération des Icônes PWA

Utiliser le site **realfavicongenerator.net** ou la commande suivante si Node.js est installé :

```bash
# Installer sharp
npm install sharp

# Script de génération (save-icons.js)
const sharp = require('sharp');
const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
sizes.forEach(s => {
  sharp('logo-source.png')
    .resize(s, s)
    .toFile(`icons/icon-${s}.png`);
});
node save-icons.js
```

**Alternative rapide** : Utiliser https://maskable.app/editor pour créer des icônes maskable.

---

## 🔒 Variables d'Environnement (Backend futur)

Créer `.env` (ne PAS commit sur Git) :
```env
# API
API_URL=https://api.pharmaci.ci
API_KEY=votre_cle_secrete

# Base de données
DB_HOST=localhost
DB_NAME=pharmaci_db
DB_USER=pharmaci_user
DB_PASS=mot_de_passe_securise

# Paiement
ORANGE_MONEY_KEY=votre_cle
MTN_MOMO_KEY=votre_cle
WAVE_KEY=votre_cle

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=contact@pharmaci.ci
SMTP_PASS=mot_de_passe_app

# SMS (pour notifications livraison)
TWILIO_SID=votre_sid
TWILIO_TOKEN=votre_token
TWILIO_FROM=+12345678
```

---

## 📊 Checklist de Déploiement

### Avant le déploiement
- [ ] Remplacer les données fictives par de vraies données API
- [ ] Générer les icônes PWA (icons/icon-*.png)
- [ ] Créer l'image OG (assets/og-image.jpg — 1200×630px)
- [ ] Mettre à jour les URLs dans manifest.json et index.html
- [ ] Configurer Google Analytics ou Matomo
- [ ] Tester sur mobile (iOS Safari + Android Chrome)
- [ ] Vérifier l'accessibilité (Lighthouse score > 90)

### DNS (si domaine pharmaci.ci)
```
Type A     pharmaci.ci          → IP_SERVEUR
Type A     www.pharmaci.ci      → IP_SERVEUR
Type CNAME www                  → pharmaci.ci
```

### Après le déploiement
- [ ] Tester `https://pharmaci.ci` dans le navigateur
- [ ] Vérifier le score Lighthouse (PWA, Performance, SEO, Accessibility)
- [ ] Soumettre le sitemap à Google Search Console
- [ ] Tester les notifications push
- [ ] Vérifier le mode offline (couper la connexion)
- [ ] Tester l'installation PWA sur mobile

---

## 📱 Fonctionnalités PWA

| Fonctionnalité          | Statut     |
|-------------------------|------------|
| Installable (A2HS)      | ✅ Prêt    |
| Mode hors ligne         | ✅ Prêt    |
| Notifications push      | ✅ Prêt    |
| Background sync         | ✅ Prêt    |
| Splash screen           | ✅ Prêt    |
| Shortcuts (raccourcis)  | ✅ Prêt    |
| Partage natif           | ✅ Prêt    |

---

## 🛠️ Stack Technique

| Élément       | Technologie              |
|---------------|--------------------------|
| Frontend      | HTML5 + CSS3 + JS vanilla |
| PWA           | Service Worker + Web App Manifest |
| Fonts         | Syne (display) + DM Sans (body) |
| Icons         | Font Awesome 6.5 |
| SEO           | Open Graph + Twitter Card + JSON-LD |
| Sécurité      | CSP + HSTS + X-Frame-Options |
| Performance   | Gzip + Cache headers + Preconnect |

---

## 📞 Support

**Développeur :** Issiaka Dev  
**Email :** dev@issiaka.ci  
**WhatsApp :** +225 07 XX XX XX  

---

> 🇨🇮 **PharmaCI** — La santé numérique en Côte d'Ivoire  
> © 2025 Issiaka Dev — Tous droits réservés
