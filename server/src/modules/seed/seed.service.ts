import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, Role } from '../users/entities/user.entity';
import { Collection } from '../collections/entities/collection.entity';
import { Category } from '../categories/entities/category.entity';
import { Hall } from '../halls/entities/hall.entity';
import { Exhibit, ExhibitStatus } from '../exhibits/entities/exhibit.entity';
import { Exhibition } from '../exhibitions/entities/exhibition.entity';
import { ExhibitionExhibit } from '../exhibitions/entities/exhibition-exhibit.entity';
import { Favorite } from '../favorites/entities/favorite.entity';

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Collection) private readonly collections: Repository<Collection>,
    @InjectRepository(Category) private readonly categories: Repository<Category>,
    @InjectRepository(Hall) private readonly halls: Repository<Hall>,
    @InjectRepository(Exhibit) private readonly exhibits: Repository<Exhibit>,
    @InjectRepository(Exhibition) private readonly exhibitions: Repository<Exhibition>,
    @InjectRepository(ExhibitionExhibit) private readonly ee: Repository<ExhibitionExhibit>,
    @InjectRepository(Favorite) private readonly favorites: Repository<Favorite>,
  ) {}

  async onModuleInit() {
    const count = await this.users.count();
    if (count > 0) {
      console.log('Seed: в БД уже есть данные, пропускаю.');
      return;
    }
    console.log('Seed: наполняю базу тестовыми данными…');

    const keeper = await this.users.save(
      this.users.create({
        email: 'keeper@museum.ru',
        name: 'Ольга Пискунова',
        password_hash: await bcrypt.hash('keeper123', 10),
        role: Role.KEEPER,
      }),
    );
    const visitor = await this.users.save(
      this.users.create({
        email: 'visitor@museum.ru',
        name: 'Анна Петрова',
        password_hash: await bcrypt.hash('visitor123', 10),
        role: Role.VISITOR,
      }),
    );

    const catPaint = await this.categories.save(this.categories.create({ name: 'Живопись' }));
    const catSculp = await this.categories.save(this.categories.create({ name: 'Скульптура' }));
    const catGraph = await this.categories.save(this.categories.create({ name: 'Графика' }));
    const catApplied = await this.categories.save(
      this.categories.create({ name: 'Декоративно-прикладное искусство' }),
    );

    const colPaint = await this.collections.save(
      this.collections.create({
        name: 'Русская живопись',
        description: 'Картины русских художников',
        keeper_id: keeper.id,
      }),
    );
    const colSculp = await this.collections.save(
      this.collections.create({
        name: 'Скульптура',
        description: 'Бронзовая и гипсовая скульптура',
        keeper_id: keeper.id,
      }),
    );
    const colGraph = await this.collections.save(
      this.collections.create({
        name: 'Графика',
        description: 'Рисунки и гравюры',
        keeper_id: keeper.id,
      }),
    );
    const colDecorative = await this.collections.save(
      this.collections.create({
        name: 'Декоративно-прикладное искусство',
        description: 'Фарфор, керамика, текстиль',
        keeper_id: keeper.id,
      }),
    );

    const hallMain = await this.halls.save(
      this.halls.create({
        name: 'Главный зал',
        floor: 1,
        description: 'Постоянная экспозиция живописи',
      }),
    );
    const hallTemp = await this.halls.save(
      this.halls.create({
        name: 'Временный зал',
        floor: 2,
        description: 'Пространство для временных выставок',
      }),
    );
    const hallSculp = await this.halls.save(
      this.halls.create({
        name: 'Зал скульптуры',
        floor: 1,
        description: 'Скульптурные композиции',
      }),
    );

    const exhibits = await this.exhibits.save([
      this.exhibits.create({
        title: '«Утро в сосновом лесу»',
        inventory_number: 'ИНВ-0001',
        description: 'Реалистичный пейзаж с медвежатами.',
        author: 'Иван Шишкин',
        creation_year: 1889,
        material: 'Холст, масло',
        status: ExhibitStatus.AVAILABLE,
        collection_id: colPaint.id,
        category_id: catPaint.id,
        hall_id: hallMain.id,
      }),
      this.exhibits.create({
        title: '«Богатыри»',
        inventory_number: 'ИНВ-0002',
        description: 'Монументальное полотно с тремя богатырями.',
        author: 'Виктор Васнецов',
        creation_year: 1898,
        material: 'Холст, масло',
        status: ExhibitStatus.EXHIBITION,
        collection_id: colPaint.id,
        category_id: catPaint.id,
        hall_id: hallMain.id,
      }),
      this.exhibits.create({
        title: '«Девятый вал»',
        inventory_number: 'ИНВ-0003',
        description: 'Морская стихия после шторма.',
        author: 'Иван Айвазовский',
        creation_year: 1850,
        material: 'Холст, масло',
        status: ExhibitStatus.AVAILABLE,
        collection_id: colPaint.id,
        category_id: catPaint.id,
        hall_id: hallMain.id,
      }),
      this.exhibits.create({
        title: '«Мыслитель»',
        inventory_number: 'ИНВ-0004',
        description: 'Бронзовая фигура задумавшегося человека.',
        author: 'Огюст Роден',
        creation_year: 1880,
        material: 'Бронза',
        status: ExhibitStatus.AVAILABLE,
        collection_id: colSculp.id,
        category_id: catSculp.id,
        hall_id: hallSculp.id,
      }),
      this.exhibits.create({
        title: '«Давид» (эскиз)',
        inventory_number: 'ИНВ-0005',
        description: 'Гипсовый эскиз ренессансной статуи.',
        author: 'Микеланджело',
        creation_year: 1504,
        material: 'Гипс',
        status: ExhibitStatus.RESTORATION,
        collection_id: colSculp.id,
        category_id: catSculp.id,
        hall_id: hallSculp.id,
      }),
      this.exhibits.create({
        title: 'Рисунок «Пушкин на прогулке»',
        inventory_number: 'ИНВ-0006',
        description: 'Карандашный набросок.',
        author: 'Александр Орловский',
        creation_year: 1830,
        material: 'Бумага, графит',
        status: ExhibitStatus.EXHIBITION,
        collection_id: colGraph.id,
        category_id: catGraph.id,
        hall_id: hallTemp.id,
      }),
      this.exhibits.create({
        title: 'Гравюра «Петербург»',
        inventory_number: 'ИНВ-0007',
        description: 'Офорт с видом города.',
        author: 'Андрей Соколов',
        creation_year: 1855,
        material: 'Бумага, офорт',
        status: ExhibitStatus.AVAILABLE,
        collection_id: colGraph.id,
        category_id: catGraph.id,
        hall_id: hallTemp.id,
      }),
      this.exhibits.create({
        title: 'Фарфоровая ваза',
        inventory_number: 'ИНВ-0008',
        description: 'Декоративная ваза с росписью.',
        author: 'Народный промысел',
        creation_year: 1950,
        material: 'Фарфор',
        status: ExhibitStatus.AVAILABLE,
        collection_id: colDecorative.id,
        category_id: catApplied.id,
        hall_id: hallTemp.id,
      }),
      this.exhibits.create({
        title: 'Шёлковая вышивка',
        inventory_number: 'ИНВ-0009',
        description: 'Панно из шёлка с растительным орнаментом.',
        author: 'Мастерская вышивки',
        creation_year: 1920,
        material: 'Шёлк, нити',
        status: ExhibitStatus.AVAILABLE,
        collection_id: colDecorative.id,
        category_id: catApplied.id,
        hall_id: hallTemp.id,
      }),
      this.exhibits.create({
        title: '«Весна. Цветущие яблони»',
        inventory_number: 'ИНВ-0010',
        description: 'Импрессионистический пейзаж.',
        author: 'Константин Коровин',
        creation_year: 1904,
        material: 'Холст, масло',
        status: ExhibitStatus.EXHIBITION,
        collection_id: colPaint.id,
        category_id: catPaint.id,
        hall_id: hallMain.id,
      }),
      this.exhibits.create({
        title: 'Портрет неизвестной',
        inventory_number: 'ИНВ-0011',
        description: 'Парадный портрет эпохи барокко.',
        author: 'Неизвестный художник',
        creation_year: 1720,
        material: 'Холст, масло',
        status: ExhibitStatus.AVAILABLE,
        collection_id: colPaint.id,
        category_id: catPaint.id,
        hall_id: hallMain.id,
      }),
      this.exhibits.create({
        title: 'Скульптура «Балерина»',
        inventory_number: 'ИНВ-0012',
        description: 'Изящная фигура танцовщицы.',
        author: 'Екатерина Александрова',
        creation_year: 1925,
        material: 'Бронза',
        status: ExhibitStatus.AVAILABLE,
        collection_id: colSculp.id,
        category_id: catSculp.id,
        hall_id: hallSculp.id,
      }),
    ]);

    const exImpression = await this.exhibitions.save(
      this.exhibitions.create({
        title: 'Импрессионизм и его влияние',
        description: 'Выставка пейзажей конца XIX — начала XX века.',
        starts_at: new Date('2026-01-15T10:00:00'),
        ends_at: new Date('2026-03-01T18:00:00'),
        hall_id: hallMain.id,
      }),
    );
    const exRenaissance = await this.exhibitions.save(
      this.exhibitions.create({
        title: 'Возрождение и барокко',
        description: 'Скульптура и живопись эпохи Возрождения.',
        starts_at: new Date('2026-02-01T10:00:00'),
        ends_at: new Date('2026-04-15T18:00:00'),
        hall_id: hallSculp.id,
      }),
    );

    await this.ee.save([
      this.ee.create({
        exhibition_id: exImpression.id,
        exhibit_id: exhibits[0].id,
      }),
      this.ee.create({
        exhibition_id: exImpression.id,
        exhibit_id: exhibits[9].id,
      }),
      this.ee.create({
        exhibition_id: exImpression.id,
        exhibit_id: exhibits[2].id,
      }),
      this.ee.create({
        exhibition_id: exImpression.id,
        exhibit_id: exhibits[7].id,
      }),
      this.ee.create({
        exhibition_id: exRenaissance.id,
        exhibit_id: exhibits[3].id,
      }),
      this.ee.create({
        exhibition_id: exRenaissance.id,
        exhibit_id: exhibits[10].id,
      }),
    ]);

    await this.favorites.save([
      this.favorites.create({ user_id: visitor.id, exhibit_id: exhibits[0].id }),
      this.favorites.create({ user_id: visitor.id, exhibit_id: exhibits[3].id }),
      this.favorites.create({ user_id: visitor.id, exhibit_id: exhibits[6].id }),
    ]);

    console.log(
      'Seed завершён: созданы хранитель (keeper@museum.ru) и посетитель (visitor@museum.ru).',
    );
  }
}