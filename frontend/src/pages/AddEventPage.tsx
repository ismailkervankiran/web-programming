import { useNavigate } from "react-router-dom";
import type { EventFormData } from "../types/campus-event";
import { useEvents } from "../context/EventsContext";
import EventForm from "../components/forms/EventForm";

const emptyForm: EventFormData = {
  title: "",
  category: "",
  date: "",
  time: "",
  location: "",
  capacity: "",
  description: ""
};

function AddEventPage() {
  const { addEvent } = useEvents();
  const navigate = useNavigate();

  return (
    <EventForm
      initialData={emptyForm}
      submitText="Kaydet"
      // Önce API (await), başarılıysa yönetim sayfası; hata olursa form yakalar
      onSubmit={async (data) => {
        await addEvent(data);
        navigate("/admin");
      }}
    />
  );
}

export default AddEventPage;
