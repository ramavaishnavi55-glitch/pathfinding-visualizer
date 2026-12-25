# Pathfinding Visualizer — BFS vs DFS

A polished, interactive 21 × 35 grid that compares Breadth First Search and Depth First Search on the same maze. Built with only HTML, CSS, and vanilla JavaScript.

## Features

- Animated BFS and DFS traversal
- Up, right, down, left DFS order with a visible backtracking state
- Guaranteed shortest-path reconstruction for BFS
- Mouse and touch wall drawing
- Draggable start and goal nodes
- Reachable random mazes
- Slow, medium, fast, and instant animation speeds
- Side-by-side result cards and CSS/JavaScript bar charts
- Responsive desktop and mobile interface
- Keyboard shortcuts: `B` BFS, `D` DFS, `C` Compare

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript (ES6+)

## Run Locally

Open `index.html` directly in a browser. No build step or dependencies are required.

You can also serve the folder with:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Algorithm Overview

### BFS

BFS uses a queue (FIFO). It removes the oldest discovered node, examines its neighbors, and enqueues them. Since an unweighted grid adds one edge per move, the first BFS discovery of the goal follows a shortest path. The parent map reconstructs that path backward.

**Complexity:** `O(V + E)`

### DFS

DFS uses a stack (LIFO). It explores one branch as deeply as possible before backtracking. This project pushes neighbors in reverse order so the first popped neighbor is Up, followed by Right, Down, and Left. The parent map reconstructs the returned branch.

**Complexity:** `O(V + E)`

## Screenshots

Add desktop and mobile screenshots here:

![Desktop screenshot](screenshots/desktop.png)
![Mobile screenshot](screenshots/mobile.png)

## Future Scope

- Dijkstra's algorithm
- A* search
- Weighted terrain
- Bi-directional BFS
- Saved mazes and shareable URLs

## Resume Bullets

- Built a production-quality 21 × 35 pathfinding visualizer in HTML, CSS, and JavaScript to compare BFS and DFS with real-time traversal and path animations.
- Implemented BFS queue, DFS stack, parent-map reconstruction, and drag/touch maze editing for an accessible algorithm-learning experience.
- Designed a responsive glassmorphism interface with algorithm metrics, winner highlighting, and dynamic comparison charts.
- Added reachable random-maze generation and tested shortest-path, no-path, mobile, and repeated-run scenarios.

## GitHub Upload and GitHub Pages

1. Create a new public GitHub repository, for example `pathfinding-visualizer`.
2. Open a terminal in this project folder.
3. Run:

```bash
git init
git add index.html style.css script.js README.md
git commit -m "Add BFS vs DFS pathfinding visualizer"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/pathfinding-visualizer.git
git push -u origin main
```

4. On GitHub, open **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select `main` and `/ (root)`, then save.
7. Wait for deployment and open the URL shown under GitHub Pages.

## Viva / Interview Questions

1. **Why does BFS find the shortest path?**
   It explores all nodes at one distance before nodes farther away, so the first goal discovery is minimum-edge distance.

2. **Why can DFS miss the shortest path?**
   It follows a branch deeply before neighboring branches, so it may find a longer valid route first.

3. **What is the BFS queue order?**
   FIFO: nodes enter at the rear and are processed from the front.

4. **What is the DFS stack order?**
   LIFO: the latest pushed node is processed first.

5. **Why does this DFS use reverse neighbor insertion?**
   It ensures Up, Right, Down, Left exploration while preserving a standard LIFO stack.

6. **What does the parent map store?**
   Each discovered node maps to the node that discovered it, enabling path reconstruction.

7. **What are V and E?**
   V is the number of grid cells; E is the number of valid adjacent edges.

8. **Does DFS require recursion?**
   No. This implementation uses an explicit stack; recursion is another valid implementation.

9. **What happens if no path exists?**
   Both algorithms exhaust reachable nodes, return an empty path, and the UI shows a toast.

10. **How does random maze generation guarantee reachability?**
    After random wall placement, the app runs BFS; if the goal is unreachable, it clears all walls.
