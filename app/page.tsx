import TodoManager from "./_components/AddTodo";

import Header from "./_components/Header";
import { ModeToggle } from "./_components/ModelToggle";

export default function Home() {
  return (
    <div>
      <Header />
      <TodoManager />
    </div>
  );
}
