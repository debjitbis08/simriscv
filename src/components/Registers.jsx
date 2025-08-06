import { AiOutlineClear, AiOutlineEdit, AiOutlineSave } from "solid-icons/ai";
import { createSignal, createEffect, For } from "solid-js";
import { Tooltip } from "./generic/Tooltip.jsx";
import { produce } from "solid-js/store";
import { store, setStore } from "../store/store";
import { toByteString } from "../utils/NumberFormat";
import { VsInfo } from "solid-icons/vs";

const ABI_NAMES = [
  "zero",
  "ra",
  "sp",
  "gp",
  "tp",
  "t0",
  "t1",
  "t2",
  "s0",
  "s1",
  "a0",
  "a1",
  "a2",
  "a3",
  "a4",
  "a5",
  "a6",
  "a7",
  "s2",
  "s3",
  "s4",
  "s5",
  "s6",
  "s7",
  "s8",
  "s9",
  "s10",
  "s11",
  "t3",
  "t4",
  "t5",
  "t6",
];

export function Registers() {
  let wasmModule;
  let hart;

  const loadHart = async () => {
    if (!wasmModule) {
      wasmModule = await import("../../public/wasm/hart.js");
      await wasmModule.default(); // call `init()`
      hart = new wasmModule.Hart();
    }
  };

  const clearRegisters = async () => {
    await loadHart();
    const cleared = Array(32).fill(0);
    setStore("harts", store.activeHart, "registers", cleared);
    for (let i = 1; i < 32; i++) {
      hart.set_register(i, 0);
    }
  };

  const updateRegister = async (index, value) => {
    if (index === 0) return;
    await loadHart();
    setStore("harts", store.activeHart, "registers", index, value);
    hart.set_register(index, value);
  };

  return (
    <div>
      <div class="flex items-center gap-2 border-b border-b-inactive-border px-1">
        <h2 class="text-lg pb-1">Registers</h2>
        <Tooltip placement="bottom">
          <Tooltip.Trigger class="tooltip__trigger text-left">
            <span class="font-bold text-sm">
              <VsInfo />
            </span>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content class="tooltip__content">
              <Tooltip.Arrow />
              <ul class="list-disc list-inside">
                <li>Double click a register to edit its value.</li>
                <li>x0 is always 0 and cannot be edited.</li>
              </ul>
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip>
        <button
          title="Clear Registers"
          class="ml-auto text-red-foreground"
          onClick={clearRegisters}
        >
          <AiOutlineClear />
        </button>
      </div>
      <div>
        <For each={store.harts[store.activeHart].registers}>
          {(value, index) => (
            <Register
              name={`x${index()} (${ABI_NAMES[index()]})`}
              nameTooltip={`General-purpose register x${index()}`}
              value={value}
              canEdit={index() !== 0}
              onSave={(newVal) => updateRegister(index(), newVal)}
            />
          )}
        </For>
      </div>
    </div>
  );
}

function Register(props) {
  const [editing, setEditing] = createSignal(false);
  const [val, setVal] = createSignal(toByteString(props.value));
  let inputRef;

  createEffect(() => {
    if (!editing()) {
      setVal(toByteString(props.value));
    }
  });

  const startEditing = () => {
    if (!props.canEdit) return;
    setEditing(true);
    setTimeout(() => inputRef?.focus());
  };

  const handleChange = (e) => {
    const newValue = e.target.value.toUpperCase();
    if (/^[0-9A-F]{0,8}$/.test(newValue)) {
      setVal(newValue);
    }
  };

  const save = () => {
    const parsed = parseInt(val(), 16);
    if (!isNaN(parsed)) {
      props.onSave(parsed >>> 0); // ensure 32-bit unsigned
    }
    setEditing(false);
  };

  const handleKey = (e) => {
    if (e.key === "Enter") save();
    if (e.key === "Escape") setEditing(false);
  };

  return (
    <div
      class="flex items-center gap-1 my-2 p-1 hover:bg-active-background group"
      onDblClick={startEditing}
    >
      <Tooltip placement="top">
        <Tooltip.Trigger class="tooltip__trigger grow text-left">
          <span class="font-bold">{props.name}</span>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content class="tooltip__content">
            <Tooltip.Arrow />
            <p>{props.nameTooltip}</p>
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip>
      <span class="font-mono text-secondary-foreground">0x</span>
      {editing() && props.canEdit ? (
        <input
          class="font-mono w-20 border-b border-b-primary-border bg-main-background"
          value={val()}
          onInput={handleChange}
          onKeyDown={handleKey}
          onBlur={save}
          ref={inputRef}
          maxlength="8"
        />
      ) : (
        <span
          class={`font-mono cursor-pointer ${props.canEdit ? "text-yellow-foreground font-bold" : ""}`}
        >
          {toByteString(props.value, 8)}
        </span>
      )}
      {props.canEdit && (
        <button
          type="button"
          class="visible md:invisible md:group-hover:visible static md:absolute -right-5 bg-none md:bg-active-background py-2 px-1"
          title="Edit"
          onClick={editing() ? save : startEditing}
        >
          {editing() ? <AiOutlineSave /> : <AiOutlineEdit />}
        </button>
      )}
    </div>
  );
}
