"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useUser } from "@clerk/nextjs";
import { BackgroundGradient } from "@/components/ui/background-gradient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { ChevronDownIcon, Edit, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

import Lottie from "lottie-react";
import loadingAnimation from "@/public/loading.json";
import Image from "next/image";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
type Todo = {
  id: number;
  title: string;
  description?: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  date?: string;
  time: string;
};
export default function TodoManager() {
  const { user } = useUser();
  const userId = user?.id;
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("");
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [time, setTime] = useState("10:30");
  const [open, setOpen] = useState(false);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(-1);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const router = useRouter();
  useEffect(() => {
    if (!user?.id) {
      router.push("/sign-in");
    }
  }, [user]);
  useEffect(() => {
    fetchTodos();
  }, []);

  const AddTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId == -1) {
        await axios.post("/api/todos", {
          title,
          description,
          status,
          date,
          time,
          userId,
        });
      } else {
        await axios.put(`/api/todos/`, {
          id: editingId,
          title,
          description,
          status,
          date,
          time,
        });
      }

      toast.success("Todo qo'shildi");

      fetchTodos();
      resetForm();
      setOpen(false);
    } catch (error: any) {
      if (error.response) {
        const status = error.response.status;

        if (status === 400) {
          toast.error("Noto‘g‘ri so‘rov (400)");
        } else if (status === 401) {
          toast.error("Avtorizatsiya talab qilinadi (401)");
        } else if (status === 403) {
          toast.error("Ruxsat yo‘q (403)");
        } else if (status === 404) {
          toast.error("Topilmadi (404)");
        } else if (status === 409) {
          toast.error("Ma'lumot allaqachon mavjud (409)");
        } else if (status >= 500) {
          toast.error("Serverda xatolik (500+)");
        } else {
          toast.error("Noma'lum xatolik");
        }
      } else {
        toast.error("Internet yo‘q yoki serverga ulanib bo‘lmadi");
      }
    }
  };
  const fetchTodos = async () => {
    try {
      const res = await axios.get("/api/todos");
      setTodos(res.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const deleteTodo = async (id: number) => {
    try {
      console.log(id);
      await axios.delete("/api/todos", { data: { id } });
      fetchTodos();
      toast.success("Todo o'chirildi");
    } catch (error) {
      console.log(error);
    }
  };

  const updateTodo = async (todo: Todo) => {
    setOpen(true);
    setTitle(todo.title);
    setDescription(todo.description ? todo.description : "");
    setStatus(todo.status);
    setDate(todo.date ? new Date(todo.date) : undefined);
    setTime(todo.time);
    setEditingId(todo.id);
  };
  const resetForm = () => {
    setTitle("");
    setDescription("");
    setStatus("");
    setDate(undefined);
    setTime("10:30");
    setEditingId(-1);
  };
  const filteredTodos = todos.filter((todo) => {
    const statusMatch = statusFilter === "ALL" || todo.status === statusFilter;
    const searchMatch = todo.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    return statusMatch && searchMatch;
  });

  return (
    <div className="p-4 space-y-6 z-10">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <Dialog
          open={open}
          onOpenChange={(isOpen) => {
            setOpen(isOpen);
            if (!isOpen) {
              resetForm();
            }
          }}
        >
          <div className="px-10">
            <DialogTrigger asChild>
              <Button
                className="dark:bg-white dark:text-black w-full"
                variant="outline"
              >
                Add Todo +
              </Button>
            </DialogTrigger>
          </div>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogDescription>Add your new todo</DialogDescription>
            </DialogHeader>
            <form onSubmit={AddTodo} className="grid gap-4 mt-2">
              <div className="grid gap-2">
                <Label className="line-clamp-1" htmlFor="title">
                  Title
                </Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  id="title"
                  placeholder="Todo title"
                />
              </div>
              <div className="grid gap-2">
                <Label className="line-clamp-2" htmlFor="description">
                  Description
                </Label>
                <Input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  id="description"
                  placeholder="Todo description"
                />
              </div>
              <div>
                <Label className="mb-2">Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                    <SelectItem value="COMPLETED">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="mb-2">Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-40 justify-between"
                      >
                        {date ? date.toLocaleDateString() : "Select date"}
                        <ChevronDownIcon className="ml-2 h-4 w-4" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        selected={date}
                        onSelect={setDate}
                        mode="single"
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div>
                  <Label>Time</Label>
                  <Input
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    type="time"
                    className="w-40 mt-2"
                  />
                </div>
              </div>
              <DialogFooter className="mt-4 flex justify-end gap-2">
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button type="submit">Save</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <div className="flex flex-col  md:w-[500px] md:flex-row md:items-center gap-2">
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search todos..."
            className=" w-full md:w-[400px] dark:bg-white dark:placeholder:text-black"
          />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full  dark:bg-white dark:text-black dark:hover:bg-white">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      {filteredTodos.length === 0 || loading ? (
        <div className="w-[200px] mx-auto">
          <h1 className="dark:text-white font-bold">Todos not found</h1>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 p-8 space-x-8 space-y-8">
          {filteredTodos.map((todo) => (
            <div key={todo.id} className="relative">
              <BackgroundGradient className="rounded-[22px] max-w-[300px] p-4 sm:p-10 h-[250px] bg-white dark:bg-zinc-900 flex flex-col justify-between">
                <div>
                  <p className="text-lg font-bold">{todo.title}</p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-2">
                    {todo.description}
                  </p>
                  <p>
                    Sana:{" "}
                    {todo.date ? new Date(todo.date).toLocaleDateString() : "-"}
                  </p>
                  <p>Vaqti:{todo.time} </p>
                </div>
                <div className="flex justify-between mt-4 ">
                  <div className="absolute  top-2 right-2 ">
                    <Button
                      className={`${
                        todo.status === "COMPLETED"
                          ? "bg-green-500"
                          : todo.status === "IN_PROGRESS"
                          ? "bg-red-500"
                          : "bg-yellow-500"
                      }`}
                      size="sm"
                    >
                      <p className="dark:text-white">{todo.status}</p>
                    </Button>
                  </div>

                  <div className="">
                    <div className="absolute right-12 bottom-2">
                      <Button
                        onClick={() => updateTodo(todo)}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white"
                        size="sm"
                      >
                        <Edit />
                      </Button>
                    </div>
                    <div className="absolute right-2 bottom-2">
                      <Button
                        onClick={() => deleteTodo(todo.id)}
                        className="bg-red-500 hover:bg-red-600 text-white"
                        size="sm"
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                </div>
              </BackgroundGradient>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
