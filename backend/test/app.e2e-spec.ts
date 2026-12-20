import 'dotenv/config';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

const akunTes = { nama: 'Akun Tes', email: 'tes-e2e@taskin.id', password: 'rahasia123' };

describe('TaskIn (e2e)', () => {
  let app: INestApplication<App>;
  let token: string;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));
    await app.init();

    const prisma = app.get(PrismaService);
    await prisma.user.deleteMany({ where: { email: akunTes.email } });
    await request(app.getHttpServer()).post('/auth/register').send(akunTes).expect(201);
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: akunTes.email, password: akunTes.password })
      .expect(200);
    token = login.body.accessToken;
  });

  it('password disimpan sebagai hash bcrypt', async () => {
    const user = await app.get(PrismaService).user.findUnique({ where: { email: akunTes.email } });
    expect(user?.password).not.toBe(akunTes.password);
    expect(user?.password.startsWith('$2b$')).toBe(true);
  });

  it('register email yang sama ditolak 409, login password salah ditolak 401', async () => {
    await request(app.getHttpServer()).post('/auth/register').send(akunTes).expect(409);
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: akunTes.email, password: 'salah12345' })
      .expect(401);
  });

  it('endpoint task tanpa token atau token palsu ditolak 401', async () => {
    await request(app.getHttpServer()).get('/task').expect(401);
    await request(app.getHttpServer())
      .get('/task')
      .set('Authorization', 'Bearer token.palsu.sekali')
      .expect(401);
  });

  it('POST, GET, PATCH, DELETE /task dengan token', async () => {
    const server = app.getHttpServer();
    const auth = `Bearer ${token}`;

    const dibuat = await request(server)
      .post('/task')
      .set('Authorization', auth)
      .send({ title: 'Task dari pengujian', description: 'Dibuat oleh e2e', priority: 'high' })
      .expect(201);
    const id = dibuat.body.id;
    expect(dibuat.body.priority).toBe('high');

    const daftar = await request(server).get('/task').set('Authorization', auth).expect(200);
    expect(daftar.body.length).toBeGreaterThan(0);

    const diubah = await request(server)
      .patch(`/task/${id}`)
      .set('Authorization', auth)
      .send({ selesai: true })
      .expect(200);
    expect(diubah.body.selesai).toBe(true);

    await request(server).delete(`/task/${id}`).set('Authorization', auth).expect(200);
    await request(server).get(`/task/${id}`).set('Authorization', auth).expect(404);
  });

  it('judul kurang dari 3 karakter dan prioritas di luar daftar ditolak 400', async () => {
    const server = app.getHttpServer();
    const auth = `Bearer ${token}`;
    await request(server).post('/task').set('Authorization', auth).send({ title: 'ab' }).expect(400);
    await request(server)
      .post('/task')
      .set('Authorization', auth)
      .send({ title: 'Judul cukup panjang', priority: 'URGENT' })
      .expect(400);
  });

  afterEach(async () => {
    await app.get(PrismaService).user.deleteMany({ where: { email: akunTes.email } });
    await app.close();
  });
});
