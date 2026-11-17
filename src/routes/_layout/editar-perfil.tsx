import { createFileRoute } from "@tanstack/react-router";
import { EditProfilePage } from "@/features/profile";

export const Route = createFileRoute("/_layout/editar-perfil")({
  head: () => ({ meta: [{ title: "Editar perfil — InfoCampus" }, { name: "description", content: "Edite suas informações pessoais e acadêmicas." }] }),
  component: EditProfilePage,
});
