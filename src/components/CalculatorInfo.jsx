import Card from './ui/Card';
import { useAppSettings } from '../contexts/AppSettingsContext';

function CalculatorInfo({ copy }) {
  const { t } = useAppSettings();

  return (
    <Card>
      <div className="space-y-4 text-sm text-slate-700">
        <section>
          <h3 className="mb-1 text-base font-semibold">{t('whatIsThis')}</h3>
          <p>{copy.description}</p>
        </section>
        <section>
          <h3 className="mb-1 text-base font-semibold">{t('formula')}</h3>
          <p className="rounded-lg border border-slate-200 bg-blue-50 p-2 font-mono text-xs text-blue-900">
            {copy.formula}
          </p>
        </section>
        <section>
          <h3 className="mb-1 text-base font-semibold">{t('example')}</h3>
          <p>{copy.example}</p>
        </section>
        <section>
          <h3 className="mb-1 text-base font-semibold">{t('faq')}</h3>
          <ul className="space-y-2">
            {copy.faqs.map((faq) => (
              <li key={faq} className="rounded-lg border border-slate-200 bg-white/90 p-2">
                {faq}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Card>
  );
}

export default CalculatorInfo;
