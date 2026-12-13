import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import BinManagement from './pages/bins/BinManagement';
import BinReport from './pages/bins/BinReport';
import VehicleManagement from './pages/vehicles/VehicleManagement';
import VehicleTracking from './pages/vehicles/VehicleTracking';
import Employees from './pages/employees/Employees';
import EmployeeAttendance from './pages/employees/EmployeeAttendance';
import EmployeeWork from './pages/employees/EmployeeWork';
import EmployeeInspection from './pages/employees/EmployeeInspection';
import RoutesPage from './pages/routes/RoutesPage';
import RouteDetails from './pages/routes/RouteDetails';
import Shifts from './pages/shifts/Shifts';
import ShiftAttendance from './pages/shifts/ShiftAttendance';
import WorkReports from './pages/work/WorkReports';
import WorkRouteChecklist from './pages/work/WorkRouteChecklist';
import InspectionReports from './pages/inspections/InspectionReports';
import SegregationLayout from './pages/segregation/SegregationLayout';
import SetupTab from './pages/segregation/SetupTab';
import CollectionLogTab from './pages/segregation/CollectionLogTab';
import HazardStoreTab from './pages/segregation/HazardStoreTab';
import ReportTab from './pages/segregation/ReportTab';
import FormsLanding from './pages/forms/FormsLanding';
import ComplaintForm from './pages/forms/ComplaintForm';
import FeedbackForm from './pages/forms/FeedbackForm';
import ComplaintFeedbackLayout from './pages/portal/ComplaintFeedbackLayout';
import ComplaintsTab from './pages/portal/ComplaintsTab';
import FeedbackTab from './pages/portal/FeedbackTab';
import { isLoggedIn } from './data/session';

function LoginGate() {
  if (isLoggedIn()) return <Navigate to="/dashboard" replace />;
  return <Login />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={<LoginGate />}
        />
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/bins" element={<BinManagement />} />
          <Route path="/bins/:id/report" element={<BinReport />} />
          <Route path="/vehicles" element={<VehicleManagement />} />
          <Route path="/vehicles/track" element={<VehicleTracking />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/employees/:id/attendance" element={<EmployeeAttendance />} />
          <Route path="/employees/:id/work" element={<EmployeeWork />} />
          <Route path="/employees/:id/inspection" element={<EmployeeInspection />} />
          <Route path="/routes" element={<RoutesPage />} />
          <Route path="/routes/:routeName" element={<RouteDetails />} />
          <Route path="/shifts" element={<Shifts />} />
          <Route path="/attendance/shift/:shiftKey" element={<ShiftAttendance />} />
          <Route path="/work-reports" element={<WorkReports />} />
          <Route path="/work-reports/:id" element={<WorkRouteChecklist />} />
          <Route path="/inspections" element={<InspectionReports />} />
          <Route path="/complaint-feedback" element={<ComplaintFeedbackLayout />}>
            <Route index element={<ComplaintsTab />} />
            <Route path="feedback" element={<FeedbackTab />} />
          </Route>
          <Route path="/segregation" element={<SegregationLayout />}>
            <Route index element={<SetupTab />} />
            <Route path="log" element={<CollectionLogTab />} />
            <Route path="hazard" element={<HazardStoreTab />} />
            <Route path="report" element={<ReportTab />} />
          </Route>
        </Route>
        <Route path="/forms" element={<FormsLanding />} />
        <Route path="/forms/complaint" element={<ComplaintForm />} />
        <Route path="/forms/feedback" element={<FeedbackForm />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
