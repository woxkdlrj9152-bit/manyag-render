#!/bin/bash
cd "$(dirname "$0")" && cat parts/a_head.js parts/b_floor.js parts/c_env.js parts/d_pose.js parts/e_comp.js parts/f_set.js parts/g_logic.js > ts/scene_n2.js
