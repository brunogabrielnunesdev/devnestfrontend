import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { ConsentRoute } from './auth/ConsentRoute'
import { ProtectedRoute } from './auth/ProtectedRoute'
import { AppLayout } from './layouts/AppLayout'
import { ChangePasswordPage } from './pages/ChangePasswordPage'
import { CourseDetailsPage } from './pages/CourseDetailsPage'
import { CoursesPage } from './pages/CoursesPage'
import { CreateCoursePage } from './pages/CreateCoursePage'
import { EditCoursePage } from './pages/EditCoursePage'
import { CourseModulesPage } from './pages/CourseModulesPage'
import { CreateModulePage } from './pages/CreateModulePage'
import { EditModulePage } from './pages/EditModulePage'
import { ModuleLessonsPage } from './pages/ModuleLessonsPage'
import { CreateLessonPage } from './pages/CreateLessonPage'
import { LessonDetailsPage } from './pages/LessonDetailsPage'
import { WatchLessonPage } from './pages/WatchLessonPage'
import { EditLessonPage } from './pages/EditLessonPage'
import { LessonQuizPage } from './pages/LessonQuizPage'
import { CreateQuizPage } from './pages/CreateQuizPage'
import { EditQuizPage } from './pages/EditQuizPage'
import { CreateQuestionPage } from './pages/CreateQuestionPage'
import { EditQuestionPage } from './pages/EditQuestionPage'
import { CreateOptionPage } from './pages/CreateOptionPage'
import { EditOptionPage } from './pages/EditOptionPage'
import { CatalogPage } from './pages/CatalogPage'
import { CatalogCourseDetailsPage } from './pages/CatalogCourseDetailsPage'
import { AdminDashboardPage } from './pages/AdminDashboardPage'
import { AdminUsersPage } from './pages/AdminUsersPage'
import { AdminCommentsPage } from './pages/AdminCommentsPage'
import { MyCoursesPage } from './pages/MyCoursesPage'
import { MyCourseDetailsPage } from './pages/MyCourseDetailsPage'
import { StudentLessonPage } from './pages/StudentLessonPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { CreateProjectPage } from './pages/CreateProjectPage'
import { ProjectDetailsPage } from './pages/ProjectDetailsPage'
import { EditProjectPage } from './pages/EditProjectPage'
import { CreateProjectUpdatePage } from './pages/CreateProjectUpdatePage'
import { EditProjectUpdatePage } from './pages/EditProjectUpdatePage'
import { HomePage } from './pages/HomePage'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { EditProfilePage } from './pages/EditProfilePage'
import { ProfilePage } from './pages/ProfilePage'
import { RegisterPage } from './pages/RegisterPage'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/landing" element={<LandingPage />} />
      <Route
        path="/login"
        element={(
          <ConsentRoute>
            <LoginPage />
          </ConsentRoute>
        )}
      />
      <Route
        path="/register"
        element={(
          <ConsentRoute>
            <RegisterPage />
          </ConsentRoute>
        )}
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<HomePage />} />
        <Route path="admin" element={<AdminDashboardPage />} />
        <Route path="admin/users" element={<AdminUsersPage />} />
        <Route path="admin/courses" element={<CoursesPage />} />
        <Route path="admin/courses/:courseId" element={<CourseDetailsPage />} />
        <Route path="admin/comments" element={<AdminCommentsPage />} />
        <Route path="catalog" element={<CatalogPage />} />
        <Route path="catalog/:courseId" element={<CatalogCourseDetailsPage />} />
        <Route path="my-courses" element={<MyCoursesPage />} />
        <Route path="my-courses/:courseId" element={<MyCourseDetailsPage />} />
        <Route path="my-courses/:courseId/lessons/:lessonId" element={<StudentLessonPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/new" element={<CreateProjectPage />} />
        <Route path="projects/:projectId" element={<ProjectDetailsPage />} />
        <Route path="projects/:projectId/edit" element={<EditProjectPage />} />
        <Route path="projects/:projectId/updates/new" element={<CreateProjectUpdatePage />} />
        <Route path="projects/:projectId/updates/:updateId/edit" element={<EditProjectUpdatePage />} />
        <Route path="courses" element={<CoursesPage />} />
        <Route path="courses/new" element={<CreateCoursePage />} />
        <Route path="courses/:courseId" element={<CourseDetailsPage />} />
        <Route path="courses/:courseId/edit" element={<EditCoursePage />} />
        <Route path="courses/:courseId/modules" element={<CourseModulesPage />} />
        <Route path="courses/:courseId/modules/new" element={<CreateModulePage />} />
        <Route path="courses/:courseId/modules/:moduleId/edit" element={<EditModulePage />} />
        <Route path="courses/:courseId/modules/:moduleId/lessons" element={<ModuleLessonsPage />} />
        <Route path="courses/:courseId/modules/:moduleId/lessons/new" element={<CreateLessonPage />} />
        <Route path="courses/:courseId/modules/:moduleId/lessons/:lessonId" element={<LessonDetailsPage />} />
        <Route path="courses/:courseId/modules/:moduleId/lessons/:lessonId/watch" element={<WatchLessonPage />} />
        <Route path="courses/:courseId/modules/:moduleId/lessons/:lessonId/edit" element={<EditLessonPage />} />
        <Route path="courses/:courseId/modules/:moduleId/lessons/:lessonId/quiz" element={<LessonQuizPage />} />
        <Route path="courses/:courseId/modules/:moduleId/lessons/:lessonId/quiz/new" element={<CreateQuizPage />} />
        <Route path="courses/:courseId/modules/:moduleId/lessons/:lessonId/quiz/edit" element={<EditQuizPage />} />
        <Route path="courses/:courseId/modules/:moduleId/lessons/:lessonId/quiz/questions/new" element={<CreateQuestionPage />} />
        <Route path="courses/:courseId/modules/:moduleId/lessons/:lessonId/quiz/questions/:questionId/edit" element={<EditQuestionPage />} />
        <Route path="courses/:courseId/modules/:moduleId/lessons/:lessonId/quiz/questions/:questionId/options/new" element={<CreateOptionPage />} />
        <Route path="courses/:courseId/modules/:moduleId/lessons/:lessonId/quiz/questions/:questionId/options/:optionId/edit" element={<EditOptionPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="profile/edit" element={<EditProfilePage />} />
        <Route path="profile/password" element={<ChangePasswordPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
