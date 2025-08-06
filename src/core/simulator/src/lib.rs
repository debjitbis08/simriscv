use wasm_bindgen::prelude::*;

/// A single RISC-V hart (hardware thread)
#[wasm_bindgen]
pub struct Hart {
    registers: [u32; 32],
    pc: u32,
}

#[wasm_bindgen]
impl Hart {
    /// Create a new Hart with PC = 0 and all registers = 0
    #[wasm_bindgen(constructor)]
    pub fn new() -> Hart {
        Hart {
            registers: [0; 32],
            pc: 0,
        }
    }

    /// Set a register (ignores writes to x0)
    #[wasm_bindgen]
    pub fn set_register(&mut self, index: usize, value: u32) {
        if index == 0 || index >= 32 {
            // x0 is hardwired to 0
            return;
        }
        self.registers[index] = value;
    }

    /// Get the value of a register (x0–x31)
    #[wasm_bindgen]
    pub fn get_register(&self, index: usize) -> u32 {
        if index == 0 || index >= 32 {
            0
        } else {
            self.registers[index]
        }
    }

    /// Get the whole register file
    #[wasm_bindgen]
    pub fn get_registers(&self) -> Vec<u32> {
        self.registers.to_vec()
    }

    /// Get or set the program counter
    #[wasm_bindgen(getter)]
    pub fn pc(&self) -> u32 {
        self.pc
    }

    #[wasm_bindgen(setter)]
    pub fn set_pc(&mut self, pc: u32) {
        self.pc = pc;
    }
}
