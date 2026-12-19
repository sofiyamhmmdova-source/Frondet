# FRONDET

Bu layihə tələbə üçün hazırlanmış frontend + backend öyrənmə platformasıdır. Layihədə:

- React + TypeScript + Tailwind CSS
- Redux Toolkit + RTK Query
- React Router
- Express.js backend
- Login / Register
- Admin dashboard
- Dərslər və video linkləri
- Əsas interfeys Azərbaycan, ingilis və rus dillərindədir; seçilmiş dil brauzerdə saxlanılır. Mühazirə və tapşırıq mətnləri Azərbaycan dilində qalır.

## Başlamaq

### Frontend

```bash
cd client
npm install
npm run dev
```

### Backend

```bash
cd server
npm install
npm run dev
```

Groq AI köməkçisinin mətn sorğuları `openai/gpt-oss-120b` modelindən istifadə edir. Backend-i başladmazdan əvvəl `GROQ_API_KEY` dəyişənini server mühitində qurun. Açarı frontend-ə və ya repozitoriyaya əlavə etməyin. Windows PowerShell-də:

```powershell
$env:GROQ_API_KEY = "your-groq-api-key"
npm run dev
```

Render deploy-unda `GROQ_API_KEY` secret dəyişənini əlavə edin; `render.yaml` `GROQ_MODEL=openai/gpt-oss-120b` dəyərini təyin edir. GPT-OSS 120B yalnız mətn modelidir; şəkilli sorğular uyğunluq üçün `GROQ_VISION_MODEL=qwen/qwen3.8-27b` ilə göndərilir. JPEG, PNG və WebP şəkilləri maksimum 8 MB ola bilər. Deploy-dan sonra `https://<render-api-url>/api/health` cavabında `aiProvider: "groq"`, `aiConfigured: true` və `aiModel: "openai/gpt-oss-120b"` olduğunu yoxlayın; bu endpoint açarın özünü göstərmir. Tətbiq öz tərəfindən sorğu sayını dəqiqədə limitləmir, lakin Groq API-nin quota, rate limit və billing şərtləri qüvvədədir.

## Admin login

- Email: admin@ismet.dev
- Şifrə: admin123

## API

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Backend ayrıca host olunursa, client-i build edərkən `VITE_API_BASE_URL` dəyişənini API ünvanına (`/api` daxil olmaqla) təyin edin.

## Canlı qeydiyyat və Render deploy-u

`render.yaml` Render-də API serverini və PostgreSQL bazasını yaradır:

1. Render-də **New > Blueprint** seçib bu GitHub reposunu qoşun və `render.yaml` konfiqurasiyasını təsdiqləyin.
2. Deploy tamamlandıqdan sonra `fronded-api` servisin URL-ini götürün. **Environment** bölməsində `GROQ_API_KEY` secret-i əlavə edib deploy edin.
3. Vercel-də `client` layihəsinin **Settings > Environment Variables** bölməsində `VITE_API_BASE_URL` dəyişənini `https://<render-api-url>/api` dəyəri ilə əlavə edin və frontend-i yenidən deploy edin. Frontend kök Render URL-ini versəniz də `/api` hissəsini özü əlavə edir.
4. Admin girişi lazımdırsa, Render servisinə `ADMIN_EMAIL` və `ADMIN_PASSWORD` dəyişənlərini əlavə edin. İlk başlanğıcda admin istifadəçisi bazada yaradılır.

Free Render API xidməti boş qalanda dayandırılır və növbəti sorğuya cavab verməsi bir qədər vaxt ala bilər. Free PostgreSQL bazası 30 gündən sonra silinir; istifadəçi hesablarını saxlamaq üçün həmin müddət bitməmiş bazanı ödənişli plana keçirin.

Lokal inkişafda backend-i `server` qovluğunda `npm install` və `npm run dev`, frontend-i isə `client` qovluğunda `npm run dev` ilə ayrı terminallarda başladın. Lokal backend `DATABASE_URL` olmadıqda yaddaşda işləyir; deploy edilmiş server isə qeydiyyatları PostgreSQL-də saxlayır.

## Məqsəd

Platforma HTML, CSS, JavaScript, Advanced JavaScript, React və TypeScript dərslərini video-linklər, praktiki öyrənmə və admin idarəetmə ilə birgə təqdim edir.
