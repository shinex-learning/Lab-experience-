import { Router } from 'express';
import { authenticate, authorize, requireActiveAccount } from '../middleware/auth';
import * as authCtrl from '../controllers/authController';
import * as groupCtrl from '../controllers/groupMemberController';
import * as bookingCtrl from '../controllers/bookingController';
import * as equipmentCtrl from '../controllers/equipmentController';
import * as labCtrl from '../controllers/laboratoryController';
import * as faultCtrl from '../controllers/faultController';
import * as reportCtrl from '../controllers/reportController';

const router = Router();

// ===== AUTH =====
router.post('/auth/register', authCtrl.registerValidators, authCtrl.register);
router.post('/auth/staff/register', authCtrl.staffRegisterValidators, authCtrl.registerStaff);
router.post('/auth/login', authCtrl.loginValidators, authCtrl.login);
router.get('/auth/profile', authenticate, authCtrl.getProfile);
router.patch('/auth/profile', authenticate, requireActiveAccount, authCtrl.updateProfile);

// ===== GROUP 12 MEMBER NAMES (separate from equipment/admin functions) =====
router.get('/group-members', groupCtrl.listGroupMembers);
router.post('/group-members/unlock', groupCtrl.unlockGroupManager);
router.post('/group-members', groupCtrl.addGroupMember);
router.patch('/group-members/:id', groupCtrl.updateGroupMember);
router.delete('/group-members/:id', groupCtrl.deleteGroupMember);

// ===== LABORATORIES =====
router.get('/laboratories', authenticate, labCtrl.getAllLaboratories);
router.get('/laboratories/:id', authenticate, labCtrl.getLaboratory);
router.post('/laboratories', authenticate, authorize('TECHNOLOGIST', 'ADMIN'), labCtrl.createLaboratory);
router.patch('/laboratories/:id', authenticate, authorize('TECHNOLOGIST', 'ADMIN'), labCtrl.updateLaboratory);
router.delete('/laboratories/:id', authenticate, authorize('TECHNOLOGIST', 'ADMIN'), labCtrl.deleteLaboratory);

// ===== EQUIPMENT =====
router.get('/equipment', authenticate, equipmentCtrl.getAllEquipment);
router.get('/equipment/:id', authenticate, equipmentCtrl.getEquipment);
router.get('/equipment/:id/availability', authenticate, equipmentCtrl.getAvailability);
router.post('/equipment', authenticate, authorize('TECHNOLOGIST', 'ADMIN'), equipmentCtrl.createEquipmentValidators, equipmentCtrl.createEquipment);
router.patch('/equipment/:id', authenticate, authorize('TECHNOLOGIST', 'ADMIN'), equipmentCtrl.updateEquipment);
router.delete('/equipment/:id', authenticate, authorize('TECHNOLOGIST', 'ADMIN'), equipmentCtrl.deleteEquipment);

// ===== BOOKINGS =====
router.post('/bookings', authenticate, requireActiveAccount, authorize('STUDENT', 'LECTURER'), bookingCtrl.createBookingValidators, bookingCtrl.createBooking);
router.get('/bookings/my', authenticate, bookingCtrl.getMyBookings);
router.get('/bookings', authenticate, authorize('TECHNOLOGIST', 'ADMIN'), bookingCtrl.getAllBookings);
router.get('/bookings/:id', authenticate, bookingCtrl.getBooking);
router.post('/bookings/:id/approve', authenticate, authorize('TECHNOLOGIST', 'ADMIN'), bookingCtrl.approveBooking);
router.post('/bookings/:id/reject', authenticate, authorize('TECHNOLOGIST', 'ADMIN'), bookingCtrl.rejectBooking);
router.post('/bookings/:id/issue', authenticate, authorize('TECHNOLOGIST', 'ADMIN'), bookingCtrl.issueBooking);
router.post('/bookings/:id/return', authenticate, authorize('TECHNOLOGIST', 'ADMIN'), bookingCtrl.returnBooking);
router.post('/bookings/:id/cancel', authenticate, requireActiveAccount, bookingCtrl.cancelBooking);

// ===== FAULT REPORTS =====
router.post('/faults', authenticate, faultCtrl.reportFaultValidators, faultCtrl.reportFault);
router.get('/faults/my', authenticate, faultCtrl.getMyFaults);
router.get('/faults', authenticate, authorize('TECHNOLOGIST', 'ADMIN'), faultCtrl.getFaults);
router.patch('/faults/:id', authenticate, authorize('TECHNOLOGIST', 'ADMIN'), faultCtrl.updateFaultStatus);

// ===== REPORTS =====
router.get('/reports/dashboard', authenticate, authorize('TECHNOLOGIST', 'ADMIN'), reportCtrl.getDashboard);
router.get('/reports/bookings', authenticate, authorize('TECHNOLOGIST', 'ADMIN'), reportCtrl.getBookingReport);
router.get('/reports/equipment', authenticate, authorize('TECHNOLOGIST', 'ADMIN'), reportCtrl.getEquipmentUtilization);
router.get('/reports/faults', authenticate, authorize('TECHNOLOGIST', 'ADMIN'), reportCtrl.getFaultSummary);

// ===== USER MANAGEMENT =====
router.get('/users', authenticate, authorize('ADMIN'), authCtrl.listUsers);
router.patch('/users/:userId/status', authenticate, authorize('ADMIN'), authCtrl.setAccountStatus);

export default router;
