import { useCallback, useEffect, useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { RoomData } from "@/types/branch";
import { branchService } from "@/services/branch";

export function RoomManager({ branchId }: { branchId: string }) {
  const [rooms, setRooms] = useState<RoomData[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      branchService
        .getRooms(branchId)
        .then(setRooms)
        .catch((e: Error) => setError(e.message)),
    [branchId],
  );
  useEffect(() => {
    void load();
  }, [load]);

  async function save(e: SubmitEvent<HTMLFormElement>, room?: RoomData) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setError("");
    try {
      await branchService.saveRoom(
        branchId,
        {
          name: String(data.get("name")),
          capacity: Number(data.get("capacity")),
        },
        room?.id,
      );
      if (!room) form.reset();
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function toggle(room: RoomData) {
    branchService
      .saveRoom(
        branchId,
        { name: room.name, capacity: room.capacity, isActive: !room.isActive },
        room.id,
      )
      .then(load)
      .catch((e: Error) => setError(e.message));
  }

  return (
    <div className="grid gap-2">
      {[...rooms, undefined].map((room) => (
        <form
          key={room?.id ?? "new"}
          onSubmit={(e) => save(e, room)}
          className="flex gap-2"
        >
          <Input
            name="name"
            aria-label="Tên phòng"
            placeholder="Tên phòng mới"
            defaultValue={room?.name}
            required
          />
          <Input
            name="capacity"
            type="number"
            aria-label="Sức chứa"
            placeholder="Sức chứa"
            className="w-28"
            min={1}
            max={500}
            defaultValue={room?.capacity}
            required
          />
          <Button type="submit" size="sm">
            {room ? "Lưu" : "Thêm"}
          </Button>
          {room && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => toggle(room)}
            >
              {room.isActive ? "Ngừng dùng" : "Dùng lại"}
            </Button>
          )}
        </form>
      ))}
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
