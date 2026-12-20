npm install
cp .env.example .env          # Windows: copy .env.example .env
npx prisma migrate dev --name init
npx prisma generate
npm run start:dev             # http://localhost:3001