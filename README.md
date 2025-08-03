# ConversationMapper

Una WebApp che analizza dialoghi tra utente e ChatGPT per generare mappe mentali interattive e riassunti strutturati, aiutando gli utenti a ricordare le loro intenzioni originali e continuare il loro lavoro.

## 🚀 Funzionalità

- **Caricamento File**: Supporta file .txt, .json, .csv con conversazioni ChatGPT
- **Analisi AI**: Utilizza OpenAI GPT-4o per analizzare le conversazioni
- **Mappe Mentali**: Genera visualizzazioni interattive dei temi principali
- **Riassunti Strutturati**: Crea riassunti ottimizzati per NotebookLM
- **Esportazione**: Esporta dati in vari formati (JSON, TXT, PDF)
- **Database**: Persistenza dati con PostgreSQL

## 🛠️ Tecnologie

- **Frontend**: React, TypeScript, Tailwind CSS, ReactFlow
- **Backend**: Express.js, Drizzle ORM
- **Database**: PostgreSQL
- **AI**: OpenAI GPT-4o
- **Build**: Vite, esbuild

## 📋 Prerequisiti

- Node.js 20+
- PostgreSQL database
- OpenAI API key

## ⚙️ Installazione

1. **Clona il repository**
   ```bash
   git clone https://github.com/tuonome/conversation-mapper.git
   cd conversation-mapper
   ```

2. **Installa le dipendenze**
   ```bash
   npm install
   ```

3. **Configura le variabili d'ambiente**
   ```bash
   cp .env.example .env
   ```
   
   Modifica `.env` con:
   ```
   DATABASE_URL=postgresql://username:password@localhost:5432/conversation_mapper
   OPENAI_API_KEY=sk-your-openai-api-key
   PORT=5000
   ```

4. **Configura il database**
   ```bash
   npm run db:push
   ```

5. **Avvia l'applicazione**
   ```bash
   # Sviluppo
   npm run dev
   
   # Produzione
   npm run build
   npm start
   ```

## 🐳 Deploy con Docker

1. **Build dell'immagine**
   ```bash
   docker build -t conversation-mapper .
   ```

2. **Avvia il container**
   ```bash
   docker run -p 5000:5000 \
     -e DATABASE_URL="your-database-url" \
     -e OPENAI_API_KEY="your-openai-key" \
     conversation-mapper
   ```

## 📁 Struttura del Progetto

```
conversation-mapper/
├── client/              # Frontend React
│   ├── src/
│   │   ├── components/  # Componenti UI
│   │   ├── pages/       # Pagine dell'app
│   │   └── lib/         # Utilità e configurazioni
├── server/              # Backend Express
│   ├── services/        # Servizi (OpenAI, Parser)
│   ├── routes.ts        # Route API
│   └── storage.ts       # Layer di persistenza
├── shared/              # Tipi e schema condivisi
└── public/              # File statici (build)
```

## 🔧 API Endpoints

- `POST /api/conversations/analyze` - Carica e analizza conversazione
- `GET /api/conversations/:id` - Ottieni conversazione per ID
- `GET /api/conversations/:id/export/:format` - Esporta conversazione

## 📝 Formati File Supportati

### TXT
```
User: La mia domanda qui
Assistant: La risposta qui
User: Altra domanda
Assistant: Altra risposta
```

### JSON (Export ChatGPT)
```json
{
  "conversations": [
    {
      "mapping": {
        "id": {
          "message": {
            "author": {"role": "user"},
            "content": {"parts": ["Testo messaggio"]}
          }
        }
      }
    }
  ]
}
```

### CSV
```csv
sender,content,timestamp
user,"La mia domanda",2024-01-01T10:00:00Z
assistant,"La risposta",2024-01-01T10:01:00Z
```

## 🤝 Contribuzioni

1. Fai un fork del progetto
2. Crea un branch per la tua feature (`git checkout -b feature/AmazingFeature`)
3. Commit le tue modifiche (`git commit -m 'Add some AmazingFeature'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Apri una Pull Request

## 📄 Licenza

Questo progetto è rilasciato sotto licenza MIT. Vedi `LICENSE` per maggiori dettagli.

## 🙏 Riconoscimenti

- [OpenAI](https://openai.com/) per l'API GPT-4o
- [ReactFlow](https://reactflow.dev/) per le mappe mentali interattive
- [shadcn/ui](https://ui.shadcn.com/) per i componenti UI
- [Drizzle ORM](https://orm.drizzle.team/) per la gestione database