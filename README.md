# Porous Media Flow Simulator

A Python tool for simulating single-phase, incompressible fluid flow through
heterogeneous porous media in 1D and 2D, using the **Finite Volume Method
(FVM)**. Given a domain, fluid properties, and boundary conditions, it
computes the steady-state pressure field and the resulting Darcy velocity
field, and plots them.

---

## 1. Overview: Modeling Flow in Porous Media

### 1.1 What is a porous medium?

A porous medium is a material (rock, soil, a filter, a packed bed, etc.)
that contains interconnected void space (pores) through which a fluid can
flow. Two properties describe it at every point in space:

- **Porosity (φ)**: the fraction of the total volume that is void space
  (0 = solid, 1 = empty). It controls *how much* fluid a unit volume can
  transmit.
- **Permeability (k)**: a measure of how easily fluid flows through the
  connected pore network. It controls *how easily* fluid moves, and depends
  strongly on the size and connectivity of the pores.

Real porous media are almost never uniform — permeability and porosity vary
from point to point (heterogeneity), which strongly affects how fluid
distributes itself through the medium. This project generates a synthetic,
spatially-correlated random porosity field (a Gaussian-filtered random
field) to mimic that natural heterogeneity, instead of assuming a single
constant value everywhere.

### 1.2 From porosity to permeability: the Kozeny–Carman equation

Permeability is not an independent input here — it is derived from the
porosity field using the **Kozeny–Carman equation**, which relates the
permeability of a bed of spherical particles to its porosity and particle
size:

```
k = (2r)^2 / 180 * φ^3 / (1 - φ)^2
```

where `r` is the particle radius and `φ` is the local porosity. This gives
a physically-grounded, spatially-varying permeability field `k(x)` (1D) or
`k(x, y)` (2D) from a single random porosity realization.

### 1.3 Governing physics: Darcy's Law + mass conservation

Flow through a porous medium at low Reynolds number is governed by
**Darcy's Law**, which states that the (superficial/Darcy) velocity is
proportional to the pressure gradient and inversely proportional to the
fluid's viscosity:

```
v = -(k / μ) ∇P
```

For a steady-state, incompressible, single-phase flow with no sources or
sinks, mass conservation requires:

```
∇ · (ρ v) = 0
```

Combining the two gives the governing PDE that the code actually solves:

```
∇ · (ρ k / μ ∇P) = 0
```

An important physical consequence (used throughout this project's
validation): in a steady, incompressible, 1D-equivalent flow with constant
cross-sectional area, the **volumetric flow rate must be the same at every
cross-section**, no matter how permeability varies locally. Heterogeneity
shows up in the *pressure* field (the gradient adapts locally to push the
same flow through tighter or looser regions), not in a varying flow rate.

### 1.4 Numerical method: cell-centered Finite Volume Method

The domain is discretized into a grid of control volumes (cells). Pressure
is solved at the center of each cell. The flux between two neighboring
cells is governed by an interface **transmissivity**, which combines the
permeabilities of both cells using a **harmonic mean** — the correct way to
combine two different porous materials in series (like resistors in an
electrical circuit), since a naive local or arithmetic average would
misrepresent the flow-limiting effect of the tighter cell.

Two boundary condition types are supported on each domain face:

- **Dirichlet**: a fixed pressure (Pa) is imposed at the boundary.
- **Neumann**: a fixed Darcy velocity / flux (m/s) is imposed at the
  boundary (positive = flow entering the domain at that face).

The resulting linear system is solved with:

- **1D**: a direct **Tri-Diagonal Matrix Algorithm (TDMA / Thomas
  algorithm)** solver — exact (up to floating point) and fast.
- **2D**: an iterative **Preconditioned Conjugate Gradient** solver, using
  an **Algebraic Multigrid (AMG)** preconditioner (via `pyamg`) for
  efficiency on the larger, sparser 2D system.

From the solved pressure field, the Darcy velocity is then computed **at
the cell faces** (using the same interface transmissivities used to build
the linear system) and averaged onto cell centers only for reporting and
plotting — this keeps the reported velocity field exactly consistent with
the mass balance already enforced by the pressure solve.

---

## 2. Installation

### 2.1 Requirements

- Python **3.10 or newer** (developed and tested with Python 3.14).
- `pip`.

> These instructions use a plain Python virtual environment and `pip`. A
> `pixi.toml` / `pixi.lock` are also present in this repository for users
> who prefer `pixi`, but they are **not** required — everything below only
> uses `pip` and `requirements.txt`.


(If you already have the project folder locally, just `cd` into it.)

### 2.2 Create and activate a virtual environment (recommended)

**Linux / macOS**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

**Windows (PowerShell)**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

### 2.3 Install the dependencies

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

This installs everything the project needs: `numpy`, `scipy`, `matplotlib`,
`pyamg` (multigrid-preconditioned solver used by the 2D case),
`scikit-image`, and their supporting packages.

### 2.4 Verify the installation

```bash
python -c "import numpy, scipy, matplotlib, pyamg; print('All dependencies OK')"
```

If this prints `All dependencies OK` with no errors, you're ready to run
the simulation.

---

## 3. Running a Simulation

Run the default case (a 100 m × 100 m block, see 3.2) with:

```bash
python main.py
```

This will:
1. Generate a synthetic, spatially-correlated porosity field for the
   configured domain.
2. Build and solve the pressure equation over the domain (1D or 2D,
   depending on the `dimension` setting).
3. Compute the resulting Darcy velocity field.
4. Open a `matplotlib` window plotting pressure and velocity, drawn at the
   cell centers (or save the figure, see below).

There are no global variables to edit. The defaults live in the
`SimulationConfig` dataclass in `main.py`; you change them with a JSON file
and command-line options:

| Option | Effect |
|---|---|
| `--config case.json` | Overrides the defaults with the fields found in the JSON file. Unknown fields are an error. |
| `--dimension 1D` or `--dimension 2D` | Overrides the dimension (the file and the defaults too). |
| `--output run.png` | Saves the figure to this file instead of opening a window (useful without a display). |

The plotting code lives in the optional `viz/` package; the solvers
themselves never import `matplotlib`.

### 3.1 Configurable parameters

#### Case selection

| Parameter | Description | Accepted values |
|---|---|---|
| `dimension` | Selects which solver to run. | `"1D"` or `"2D"` |

#### Simulation box (units: meters)

| Parameter | Description |
|---|---|
| `x_initial_frontier`, `x_final_frontier` | Domain extent along x. |
| `y_initial_frontier`, `y_final_frontier` | Domain extent along y (defines the cross-sectional area for 1D, and the y-extent of the grid for 2D). |
| `z_initial_frontier`, `z_final_frontier` | Domain extent along z. Used only for the depth of the faces (`z_final-z_initial`) — the model is not discretized in z, so there is no z cell size. |
| `x_cell_size` | Grid cell size along x. Determines the number of control volumes: `(x_final - x_initial) / x_cell_size`. |
| `y_cell_size` | Grid cell size along y (2D only). |
| 
> **Mesh note**: the domain length in each direction must be an integer
> multiple of the corresponding (positive) cell size. The number of cells is
> `round((final - initial) / cell_size)`, so floating-point noise is
> tolerated (`0.3 / 0.1` gives 3 cells, not 2). If the ratio is not an integer
> (relative tolerance 1e-9), or if the domain is shorter than one cell, a
> `ValueError` is raised. The porosity generator and the solvers use the same
> rule.

#### Fluid properties

| Parameter | Description | Units |
|---|---|---|
| `viscosity` | Dynamic viscosity of the fluid. | Pa·s |
| `density` | Fluid density. | kg/m³ |

#### Kozeny–Carman / porosity field parameters

| Parameter | Description | Units |
|---|---|---|
| `particle_radius` | Radius of the (assumed spherical) grains used in the Kozeny–Carman permeability equation. | m |
| `porosity_min`, `porosity_max` | Range of the generated random porosity field. | dimensionless (0–1) |
| `porosity_correlation_length` | Spatial correlation length of the field (how "patchy" vs. "smooth" it looks): the sigma of the Gaussian filter, in cells. Default `3.0`. | cells |
| `random_seed` | Seed of the porosity field, for reproducible runs. Default `42`; `null` in JSON gives a different field every run. | – |

#### Boundary conditions

Each domain face (x initial/final, y initial/final) has an independent
boundary, given as a one-entry mapping `{type: value}`:

| Parameter | Description |
|---|---|
| `boundary_initial_frontier_x`, `boundary_final_frontier_x` | `{"dirichlet": pressure_in_Pa}` (fixed pressure) or `{"neumann": velocity_in_m_per_s}` (fixed Darcy velocity) at the x=start / x=end faces. |
| `boundary_initial_frontier_y`, `boundary_final_frontier_y` | Same, for the y faces (2D only). |

> A Neumann value is the Darcy velocity along **+x** (or **+y**): positive
> means flow **entering** the domain at the initial face and flow **leaving**
> it at the final face. At least one face must be Dirichlet, otherwise the
> pressure is defined only up to a constant and the solver rejects the case.

### 3.2 Example configuration

The default configuration simulates a 100 m × 100 m block with a
heterogeneous porosity field (φ between 0.1 and 0.3), fluid with water-like
properties, fluid injected at a fixed rate at `x=0` (Neumann,
`1e-4 m/s`), a fixed outlet pressure at `x=100` (Dirichlet, `101325 Pa`,
i.e. atmospheric pressure), and sealed (no-flow) top/bottom boundaries in
`y` for the 2D case. The same case written as a JSON file (every field is
optional; missing ones keep the default):

```json
{
  "dimension": "2D",
  "x_initial_frontier": 0, "x_final_frontier": 100,
  "y_initial_frontier": 0, "y_final_frontier": 100,
  "z_initial_frontier": 0, "z_final_frontier": 100,
  "x_cell_size": 1.0, "y_cell_size": 1.0,
  "viscosity": 1e-3,
  "density": 1000,
  "particle_radius": 1e-4,
  "porosity_min": 0.1, "porosity_max": 0.3,
  "porosity_correlation_length": 3.0,
  "random_seed": 42,
  "boundary_initial_frontier_x": {"neumann": 1e-4},
  "boundary_final_frontier_x": {"dirichlet": 101325},
  "boundary_initial_frontier_y": {"neumann": 0.0},
  "boundary_final_frontier_y": {"neumann": 0.0}
}
```

Run it with `python main.py --config case.json`. Using `--dimension 1D` runs
the same physical setup collapsed to a single x-direction (the y boundary
conditions are simply ignored in that case).

### 3.3 A note on performance

The 1D case is solved directly (TDMA) and is essentially instantaneous
even for large domains. The 2D case is solved iteratively (Conjugate
Gradient + Algebraic Multigrid); a fine mesh (small `x_cell_size` /
`y_cell_size` over a large domain) will take longer to solve than a coarse
one. If a run feels slow, try coarsening the mesh first to confirm the
setup is correct before refining it.
