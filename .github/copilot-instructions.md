# Copilot Instructions

<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

## Project Context
This is a real-time chat application built with Next.js, TypeScript, and Firebase. The application includes:

- **Authentication**: Google OAuth using Firebase Auth
- **Real-time messaging**: Firebase Firestore with real-time listeners
- **File uploads**: Images and voice messages using Firebase Storage
- **Push notifications**: Firebase Cloud Messaging
- **UI/UX**: Modern design with Tailwind CSS and responsive layout

## Development Guidelines

### Code Style
- Use TypeScript with strict type checking
- Follow Next.js 14+ App Router conventions
- Use functional components with React hooks
- Implement proper error handling and loading states
- Use Tailwind CSS for styling with consistent design system

### Firebase Integration
- Use Firebase v9+ modular SDK
- Implement proper security rules for Firestore and Storage
- Handle offline capabilities with Firestore offline persistence
- Use Firebase Admin SDK for server-side operations when needed

### Chat Features
- Implement real-time message synchronization
- Support for text, image, and voice messages
- User presence indicators (online/offline status)
- Message read receipts and timestamps
- Proper message ordering and pagination

### Performance
- Implement proper image optimization and lazy loading
- Use Next.js Image component for images
- Implement virtual scrolling for large chat histories
- Optimize bundle size and implement code splitting

### Security
- Validate all user inputs on both client and server
- Implement proper authentication guards
- Sanitize user-generated content
- Follow Firebase security best practices
