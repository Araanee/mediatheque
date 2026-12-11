import { HttpResponse, http } from "msw";
import type { Book } from "@/features/books/api/schemas.ts";
import type { User } from "@/features/auth";

export const lea: User = { id: "u2", email: "lea@mediatheque.fr", name: "Léa Martin", role: "member" };
export const admin: User = { id: "u1", email: "admin@mediatheque.fr", name: "Camille Admin", role: "admin" };

const PASSWORDS: Record<string, string> = { [lea.email]: "lea", [admin.email]: "admin" };
const USERS = [lea, admin];

const INITIAL_BOOKS: Book[] = [
  { id: "1", isbn: "9782625276015", title: "Dune", author: "Frank Herbert", genre: "sf", year: 1965, borrowedBy: null, dueDate: null },
  { id: "2", isbn: "9782962459577", title: "Le Petit Prince", author: "Antoine de Saint-Exupéry", genre: "jeunesse", year: 1943, borrowedBy: null, dueDate: null },
  { id: "3", isbn: "9782895559795", title: "Fondation", author: "Isaac Asimov", genre: "sf", year: 1951, borrowedBy: "u2", dueDate: "2099-12-31" },
  { id: "4", isbn: "9782131860913", title: "Les Misérables", author: "Victor Hugo", genre: "roman", year: 1862, borrowedBy: "u2", dueDate: "2020-01-01" },
];

// Un mini json-server en mémoire.
let books: Book[] = structuredClone(INITIAL_BOOKS);

export function resetBooks() {
  books = structuredClone(INITIAL_BOOKS);
}

function sortBooks(list: Book[], sort: string | null): Book[] {
  const descending = sort?.startsWith("-") ?? false;
  const key = (sort ?? "title").replace(/^-/, "") as keyof Book;
  return list.toSorted((a, b) => {
    const left = a[key] ?? "";
    const right = b[key] ?? "";
    const order = typeof left === "number" && typeof right === "number"
      ? left - right
      : String(left).localeCompare(String(right), "fr");
    return descending ? -order : order;
  });
}

export const handlers = [
  http.get("*/api/books", ({ request }) => {
    const params = new URL(request.url).searchParams;
    const title = params.get("title:contains")?.toLowerCase();
    const genre = params.get("genre");
    const borrowedBy = params.get("borrowedBy");

    const filtered = books.filter(
      (book) =>
        (!title || book.title.toLowerCase().includes(title)) &&
        (!genre || book.genre === genre) &&
        (!borrowedBy || book.borrowedBy === borrowedBy),
    );
    const sorted = sortBooks(filtered, params.get("_sort"));

    const page = params.get("_page");
    if (page === null) return HttpResponse.json(sorted);

    const perPage = Number(params.get("_per_page") ?? 10);
    const start = (Number(page) - 1) * perPage;
    return HttpResponse.json({
      data: sorted.slice(start, start + perPage),
      items: sorted.length,
      pages: Math.max(1, Math.ceil(sorted.length / perPage)),
    });
  }),

  http.get("*/api/books/:id", ({ params }) => {
    const book = books.find((candidate) => candidate.id === params.id);
    return book ? HttpResponse.json(book) : HttpResponse.json({ error: "not_found" }, { status: 404 });
  }),

  http.post("*/api/books", async ({ request }) => {
    const input = (await request.json()) as Omit<Book, "id" | "borrowedBy" | "dueDate">;
    if (books.some((book) => book.isbn === input.isbn)) {
      return HttpResponse.json({ error: "isbn_taken" }, { status: 409 });
    }
    const book: Book = { ...input, id: String(books.length + 1), borrowedBy: null, dueDate: null };
    books.push(book);
    return HttpResponse.json(book, { status: 201 });
  }),

  http.patch("*/api/books/:id", async ({ params, request }) => {
    const book = books.find((candidate) => candidate.id === params.id);
    if (!book) return HttpResponse.json({ error: "not_found" }, { status: 404 });
    const changes = (await request.json()) as Partial<Book>;
    if (changes.borrowedBy) {
      if (book.borrowedBy) return HttpResponse.json({ error: "already_borrowed" }, { status: 409 });
      if (books.filter((b) => b.borrowedBy === changes.borrowedBy).length >= 3) {
        return HttpResponse.json({ error: "loan_limit" }, { status: 409 });
      }
    }
    Object.assign(book, changes, { id: book.id });
    return HttpResponse.json(book);
  }),

  http.post("*/api/login", async ({ request }) => {
    const { email, password } = (await request.json()) as { email: string; password: string };
    const user = USERS.find((candidate) => candidate.email === email);
    return user && PASSWORDS[email] === password
      ? HttpResponse.json(user)
      : HttpResponse.json({ error: "invalid_credentials" }, { status: 401 });
  }),
];
