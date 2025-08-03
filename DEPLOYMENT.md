# Guida al Deployment di ConversationMapper

## 🚀 Deploy Rapido

### 1. Preparazione
```bash
# Clona il repository
git clone https://github.com/tuonome/conversation-mapper.git
cd conversation-mapper

# Rendi eseguibile lo script di deploy
chmod +x deploy.sh

# Esegui il deploy automatico
./deploy.sh
```

### 2. Configurazione Variabili d'Ambiente
```bash
# Copia il file di esempio
cp .env.example .env

# Modifica con i tuoi valori
nano .env
```

Variabili richieste:
- `DATABASE_URL`: URL del database PostgreSQL
- `OPENAI_API_KEY`: Chiave API di OpenAI
- `PORT`: Porta del server (default: 5000)

### 3. Avvio Produzione
```bash
npm start
```

L'app sarà disponibile su `http://localhost:5000`

## ☁️ Deploy su Piattaforme Cloud

### Railway
1. Connetti il repository GitHub
2. Configura le variabili d'ambiente
3. Railway rileverà automaticamente Node.js e farà il deploy

### Render
1. Crea un nuovo Web Service
2. Connetti il repository GitHub
3. Imposta:
   - Build Command: `npm run build`
   - Start Command: `npm start`
   - Node Version: 20

### Vercel (solo per frontend)
1. `npm install -g vercel`
2. `vercel`
3. Segui le istruzioni guidate

### DigitalOcean App Platform
1. Crea una nuova App
2. Connetti il repository
3. Configura:
   - Type: Web Service
   - Source Directory: `/`
   - Build Command: `npm run build`
   - Run Command: `npm start`

## 🐳 Deploy con Docker

### Build e Run Locale
```bash
# Build dell'immagine
docker build -t conversation-mapper .

# Run con variabili d'ambiente
docker run -p 5000:5000 \
  -e DATABASE_URL="your-database-url" \
  -e OPENAI_API_KEY="your-openai-key" \
  conversation-mapper
```

### Docker Compose
Crea `docker-compose.yml`:
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - NODE_ENV=production
    depends_on:
      - postgres
      
  postgres:
    image: postgres:15
    environment:
      - POSTGRES_DB=conversation_mapper
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

Avvio:
```bash
docker-compose up -d
```

## 🔧 Configurazione Database

### PostgreSQL Locale
```bash
# Installa PostgreSQL
sudo apt install postgresql postgresql-contrib

# Crea database e utente
sudo -u postgres psql
CREATE DATABASE conversation_mapper;
CREATE USER app_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE conversation_mapper TO app_user;
\q

# Aggiorna DATABASE_URL
DATABASE_URL=postgresql://app_user:your_password@localhost:5432/conversation_mapper
```

### Database Cloud

**Neon** (Consigliato):
1. Registrati su neon.tech
2. Crea un nuovo progetto
3. Copia l'URL di connessione
4. Incolla in `DATABASE_URL`

**Supabase**:
1. Crea un progetto su supabase.com
2. Vai su Settings > Database
3. Copia l'URI di connessione
4. Usa come `DATABASE_URL`

## 🔑 Configurazione OpenAI

1. Vai su https://platform.openai.com/api-keys
2. Crea una nuova chiave API
3. Copia la chiave (inizia con `sk-`)
4. Aggiungi come `OPENAI_API_KEY`

## 📊 Monitoraggio

### Health Check
L'app espone un endpoint di health check:
```bash
curl http://localhost:5000/api/health
```

### Logs
```bash
# Con Docker
docker logs conversation-mapper

# Con PM2 (se installato)
pm2 logs conversation-mapper

# Log diretti
tail -f logs/app.log
```

## 🔒 Sicurezza

### Variabili d'Ambiente
- Non mai committare `.env` su Git
- Usa gestori di segreti per produzione
- Ruota le chiavi API regolarmente

### HTTPS
Per produzione, configura sempre HTTPS:
- Nginx con Let's Encrypt
- Cloudflare
- Load balancer della piattaforma cloud

### Database
- Abilita SSL per connessioni database
- Usa connection pooling
- Backup regolari

## 🚨 Troubleshooting

### Errori Comuni

**"Cannot find build directory"**
```bash
# Assicurati di aver fatto il build
npm run build
ls -la dist/public/
```

**"Database connection failed"**
```bash
# Verifica la connessione
psql $DATABASE_URL -c "SELECT 1;"
```

**"OpenAI API error"**
```bash
# Testa la chiave API
curl -H "Authorization: Bearer $OPENAI_API_KEY" \
  https://api.openai.com/v1/models
```

### Performance
- Usa un CDN per file statici
- Abilita compressione gzip
- Configura caching appropriato
- Monitora memoria e CPU

## 📝 Checklist Deploy

- [ ] Repository GitHub configurato
- [ ] Variabili d'ambiente impostate
- [ ] Database PostgreSQL pronto
- [ ] Chiave OpenAI valida
- [ ] Build completato senza errori
- [ ] Health check funzionante
- [ ] HTTPS configurato (produzione)
- [ ] Monitoring attivo
- [ ] Backup database configurato