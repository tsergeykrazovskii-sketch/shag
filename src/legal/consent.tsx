import ReactDOM from 'react-dom/client';
import '../index.css';
import LegalPage, { operator, Fill, siteHost, P, UL } from './LegalPage';

function Consent() {
  return (
    <LegalPage title="Согласие на обработку персональных данных">
      <P>
        Отправляя заявку через форму на сайте {siteHost || 'сайте'} и отмечая соответствующее поле, я свободно,
        своей волей и в своём интересе даю согласие{' '}
        <Fill value={operator.fullName} placeholder="ФИО оператора полностью" />, ИНН{' '}
        <Fill value={operator.inn} placeholder="ИНН" /> (далее — Оператор), на обработку моих персональных
        данных на следующих условиях.
      </P>

      <P><strong className="text-white">Перечень персональных данных:</strong></P>
      <UL>
        <li>имя;</li>
        <li>номер телефона;</li>
        <li>сведения, указанные мной в сообщении.</li>
      </UL>

      <P>
        <strong className="text-white">Цели обработки:</strong> обработка заявки, связь со мной, обсуждение
        задачи и условий сотрудничества.
      </P>

      <P>
        <strong className="text-white">Действия с персональными данными:</strong> сбор, запись, систематизация,
        накопление, хранение, уточнение, извлечение, использование, удаление, уничтожение. Обработка ведётся
        с использованием средств автоматизации и без них.
      </P>

      <P>
        <strong className="text-white">Срок действия:</strong> согласие действует до достижения целей обработки
        или до его отзыва, но не более <Fill value="" placeholder="1 года" /> с момента получения.
      </P>

      <P>
        <strong className="text-white">Отзыв согласия:</strong> я могу отозвать согласие, направив Оператору
        заявление на e-mail <Fill value={operator.email} placeholder="e-mail для обращений" /> или
        в Telegram {operator.telegram}. После отзыва Оператор прекращает обработку и уничтожает персональные
        данные в течение 30 дней, если иное не предусмотрено законом.
      </P>

      <P>
        Я подтверждаю, что ознакомлен(а) с{' '}
        <a href="/privacy.html" className="text-emerald-400 hover:underline">Политикой в отношении обработки персональных данных</a>.
      </P>
    </LegalPage>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(<Consent />);
