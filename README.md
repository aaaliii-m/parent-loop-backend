# ParentLoop - School Communication & Management Platform

ParentLoop is a comprehensive school communication and management platform designed to bridge the gap between schools, teachers, and parents. The application provides real-time communication, academic tracking, and administrative tools to enhance the educational experience.

## 🚀 Features Overview

### **Multi-Role User System**
- **Admin**: Full system management and oversight
- **Teacher**: Class management and parent communication
- **Parent**: Student progress monitoring and school communication

### **Core Modules**

#### 📊 **Admin Dashboard**
- **User Management**: Approve/reject teacher and parent registrations
- **System Analytics**: Real-time statistics and performance metrics
- **Data Quality Monitoring**: Identify and fix data inconsistencies
- **Compliance Tracking**: FERPA/COPPA consent management
- **Notification Health**: Monitor email and push notification delivery
- **Quick Actions**: Create classes, upload rosters, generate parent codes

#### 👨‍🏫 **Teacher Features**
- **Class Management**: Create and manage classes with student rosters
- **Homework Assignment**: Create, assign, and track homework completion
- **Attendance Tracking**: Record daily attendance with status tracking
- **Assessment Management**: Create and grade assessments
- **Communication**: Send messages to parents about homework, behavior, and logistics
- **Announcements**: Post class-specific announcements
- **Calendar Events**: Schedule and manage class events

#### 👨‍👩‍👧‍👦 **Parent Features**
- **Student Progress**: Monitor homework completion and academic performance
- **Attendance Tracking**: View attendance records and patterns
- **Communication**: Receive and respond to teacher messages
- **Announcements**: Access school and class announcements
- **Calendar**: View upcoming events and important dates
- **Real-time Updates**: Get instant notifications about student progress

#### 📚 **Academic Management**
- **Homework System**: 
  - Create assignments with due dates and instructions
  - Track completion status (assigned, done at home, submitted in class)
  - Attach files and resources
- **Assessment Tracking**:
  - Create assessments with maximum scores
  - Record individual student grades
  - Generate performance reports
- **Grade Management**: Comprehensive grading system with comments

#### 📅 **Calendar & Events**
- **Event Types**: Exams, PTMs, holidays, sports, academic events
- **Audience Targeting**: All, teachers, parents, or students
- **Status Management**: Active, cancelled, or completed events
- **Location Support**: Optional location information for events

#### 📢 **Communication System**
- **Announcements**: 
  - School-wide and targeted announcements
  - Multiple types: general, urgent, event
  - Draft, published, and archived statuses
- **Messaging**: 
  - Thread-based conversations
  - Topic categorization (homework, behavior, logistics)
  - File attachments support
- **Real-time Notifications**: Socket.IO integration for instant updates

#### 📈 **Attendance Management**
- **Daily Tracking**: Record present, absent, or late status
- **Reason Documentation**: Optional reason for absences
- **Bulk Operations**: Efficient bulk attendance recording
- **Historical Data**: Comprehensive attendance history

## 🏗️ Technical Architecture

### **Backend Stack**
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js with middleware support
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT-based authentication
- **Real-time**: Socket.IO for live updates
- **Security**: Helmet, CORS, rate limiting
- **Validation**: Zod schema validation

### **Frontend Stack**
- **Framework**: React 18 with TypeScript
- **Routing**: React Router DOM
- **State Management**: React Query for server state
- **Styling**: Tailwind CSS with responsive design
- **UI Components**: Lucide React icons
- **Forms**: React Hook Form with Zod validation
- **Notifications**: React Hot Toast
- **Date Handling**: date-fns library

### **Database Models**

#### **User Management**
- `User`: Multi-role users with approval workflow
- `Student`: Student profiles with guardian relationships
- `Class`: Class organization with teacher assignments

#### **Academic Tracking**
- `Homework`: Assignment creation and management
- `HomeworkStatus`: Individual student completion tracking
- `Assessment`: Test and evaluation management
- `Grade`: Individual student grades and comments
- `Attendance`: Daily attendance records

#### **Communication**
- `Message`: Thread-based messaging system
- `Announcement`: School-wide communication
- `CalendarEvent`: Event scheduling and management

## 🔄 Workflows

### **User Registration & Approval**
1. **Registration**: Users register with role selection (parent/teacher)
2. **Pending Status**: New users start with 'pending' approval status
3. **Admin Review**: Administrators review and approve/reject registrations
4. **Account Activation**: Approved users can access the platform

### **Class Setup Process**
1. **Admin Creates Class**: Administrators create classes and assign teachers
2. **Student Enrollment**: Students are enrolled in classes with guardian links
3. **Teacher Access**: Teachers gain access to their assigned classes
4. **Parent Linking**: Parents are linked to their children's classes

### **Homework Workflow**
1. **Assignment Creation**: Teachers create homework with due dates
2. **Parent Notification**: Parents receive notifications about new assignments
3. **Completion Tracking**: Teachers update homework completion status
4. **Progress Monitoring**: Parents can track homework completion

### **Attendance Management**
1. **Daily Recording**: Teachers record daily attendance
2. **Status Tracking**: Present, absent, or late status recording
3. **Parent Notification**: Parents receive attendance updates
4. **Historical Analysis**: Comprehensive attendance reporting

### **Communication Flow**
1. **Message Creation**: Teachers/parents create messages with topics
2. **Thread Management**: Messages are organized in conversation threads
3. **Real-time Delivery**: Socket.IO ensures instant message delivery
4. **File Sharing**: Support for file attachments in messages

### **Assessment & Grading**
1. **Assessment Creation**: Teachers create assessments with maximum scores
2. **Grade Recording**: Individual student grades are recorded
3. **Performance Analysis**: Generate reports and track progress
4. **Parent Access**: Parents can view their child's academic performance

## 🚀 Getting Started

### **Prerequisites**
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm package manager

### **Backend Setup**
```bash
cd backend
npm install
cp env.example .env
# Configure your .env file with MongoDB URI and JWT secret
npm run dev
```

### **Frontend Setup**
```bash
cd frontend
npm install
npm run dev
```

### **Environment Variables**
```env
# Backend (.env)
MONGODB_URI=mongodb://localhost:27017/parentloop
JWT_SECRET=your-secret-key
PORT=3000
FRONTEND_URL=http://localhost:5173

# Frontend (vite.config.ts)
VITE_API_URL=http://localhost:3000/api
```

## 📱 User Interface

### **Admin Interface**
- **Dashboard**: Comprehensive overview with quick actions
- **User Management**: Approve/reject user registrations
- **System Analytics**: Real-time statistics and monitoring
- **Announcement Management**: Create and publish school announcements
- **Calendar Management**: Schedule and manage school events

### **Teacher Interface**
- **Reports Dashboard**: Student progress and class overview
- **Document Management**: Upload and organize class materials
- **Communication Center**: Message parents and manage conversations
- **Announcements**: Create class-specific announcements
- **Calendar**: View and manage class events

### **Parent Interface**
- **Progress Reports**: Monitor student academic performance
- **Announcements**: Access school and class announcements
- **Calendar**: View upcoming events and important dates
- **Communication**: Message teachers and receive updates

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-based Access Control**: Granular permissions per user role
- **Input Validation**: Comprehensive schema validation with Zod
- **Rate Limiting**: Protection against abuse and DDoS
- **CORS Configuration**: Secure cross-origin resource sharing
- **Helmet Security**: Additional security headers

## 📊 Data Management

- **MongoDB Integration**: Scalable NoSQL database
- **Indexed Queries**: Optimized database performance
- **Data Validation**: Schema-level validation and constraints
- **Audit Trails**: Timestamp tracking for all records
- **Soft Deletes**: Data preservation and recovery options

## 🔄 Real-time Features

- **Socket.IO Integration**: Live updates and notifications
- **Room-based Messaging**: Organized conversation threads
- **Instant Notifications**: Real-time status updates
- **Live Dashboard**: Dynamic statistics and metrics

## 📈 Monitoring & Analytics

- **System Health**: Real-time monitoring of application status
- **User Activity**: Track user engagement and system usage
- **Performance Metrics**: Monitor response times and throughput
- **Error Tracking**: Comprehensive error logging and reporting

## 🚀 Deployment

### **Development**
```bash
# Backend
cd backend
npm run dev

# Frontend
cd frontend
npm run dev
```

### **Production**
```bash
# Backend
cd backend && npm run build && npm start

# Frontend
cd frontend && npm run build
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions, please contact the development team or create an issue in the repository.

---

**ParentLoop** - Bridging the gap between schools, teachers, and parents through innovative communication and management tools. 
