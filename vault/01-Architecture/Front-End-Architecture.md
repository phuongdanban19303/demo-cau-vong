# Front-End Architecture

## Tech Stack

- **React 19** + **TypeScript (strict)** + **Vite**
- **Vitest** + **React Testing Library** (`jsdom`)
- **ESLint** (flat config) + **Prettier**

## Feature-Based Boundaries

- Mỗi tính năng nằm trong `src/features/<feature>/` và chỉ export public API qua `index.ts`.
- UI dùng chung đặt tại `src/components/ui/`.
- API client đặt tại `src/services/apiClient.ts`.
- Luôn dùng path alias `@/` trỏ vào `src/`.
