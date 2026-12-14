import PageHeader from '../../components/PageHeader';
import ReportTab from './ReportTab';
import './Segregation.css';

export default function SegregationLayout() {
  return (
    <div className="segregation-page">
      <PageHeader
        title="Segregation report"
        description="Wet waste, and dry waste split into plastic, cardboard, thermocol, and other."
      />
      <ReportTab />
    </div>
  );
}
