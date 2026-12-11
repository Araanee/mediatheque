import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { HttpError } from "@/shared/api/http.ts";
import { Button } from "@/shared/ui/button.tsx";
import { Field, inputClass } from "@/shared/ui/Field.tsx";
import { useCreateBook } from "../api/mutations.ts";
import {
  BookInputSchema,
  GENRES,
  GENRE_LABELS,
  type Book,
  type BookInput,
} from "../api/schemas.ts";

export function BookForm({ onCreated }: { onCreated: (book: Book) => void }) {
  const createBook = useCreateBook();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BookInput>({
    resolver: zodResolver(BookInputSchema),
    defaultValues: { genre: "roman" },
  });

  async function onSubmit(input: BookInput) {
    try {
      const book = await createBook.mutateAsync(input);
      onCreated(book);
    } catch (error) {
      if (error instanceof HttpError && error.code === "isbn_taken") {
        setError("isbn", { message: "Cet ISBN est déjà au catalogue" });
      } else {
        setError("root", { message: "L'enregistrement a échoué, réessayez." });
      }
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
      <Field label="Titre" error={errors.title?.message}>
        {(control) => <input {...control} {...register("title")} className={inputClass} />}
      </Field>
      <Field label="Auteur" error={errors.author?.message}>
        {(control) => <input {...control} {...register("author")} className={inputClass} />}
      </Field>
      <Field label="ISBN" error={errors.isbn?.message}>
        {(control) => (
          <input {...control} {...register("isbn")} inputMode="numeric" className={inputClass} />
        )}
      </Field>
      <Field label="Année" error={errors.year?.message}>
        {(control) => (
          <input
            {...control}
            {...register("year", { valueAsNumber: true })}
            type="number"
            className={inputClass}
          />
        )}
      </Field>
      <Field label="Genre" error={errors.genre?.message}>
        {(control) => (
          <select {...control} {...register("genre")} className={inputClass}>
            {GENRES.map((genre) => (
              <option key={genre} value={genre}>
                {GENRE_LABELS[genre]}
              </option>
            ))}
          </select>
        )}
      </Field>
      {errors.root && (
        <p role="alert" className="text-destructive">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Enregistrement…" : "Ajouter"}
      </Button>
    </form>
  );
}
