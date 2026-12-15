---
layout: default
title: Portfolio
---

# Maker Projects

Here is a collection of my maker projects, ranging from mechanical designs to fully integrated robots with custom machining, PCBs, low-level control, GUI interfaces, and high-level planning with perception stacks. With every unfinished project, I've gained insights to avoid repeating those mistakes, and with every finished one, I get to capture some great photos! 

Special thanks to the [Invention Studio at Georgia Tech](https://inventionstudio.gatech.edu/), where I volunteer and bring many of these ideas to life. All of these overviews are very brief, so let me know if you have any questions!

---

<div class="portfolio-grid">
  <!-- Project 0 -->
  <div class="portfolio-card" onclick="toggleModal('modal0')">
    <h2>Hydra: Self-Rearranging Robot</h2>
    <p>Fully Designed &middot; 30 Units Manufactured &middot; In-Simulation Controller &middot; RL Form-Based Controller</p>
  </div>
  
  <!-- Project 1 -->
  <div class="portfolio-card" onclick="toggleModal('modal1')">
    <h2>Icarus: Humanoid Robot</h2>
    <p>Fully Designed &middot; Hip-Down Manufactured &middot; Stress-Tested</p>
  </div>

  <!-- Project 2 -->
  <div class="portfolio-card" onclick="toggleModal('modal2')">
    <h2>FINGIE: 27 DoF Robotic Hand</h2>
    <p>Fully Designed &middot; Fully Manufactured &middot; Inverse-Kinematics</p>
  </div>

  <!-- Project 3 -->
  <div class="portfolio-card" onclick="toggleModal('modal3')">
    <h2>Dum-E: Modular Robotic Arm + Generalized End Effector</h2>
    <p>Fully Designed &middot; Fully Manufactured &middot; Custom PCBs &middot; Inverse-Kinematics</p>
  </div>

  <!-- Project 4 -->
  <div class="portfolio-card" onclick="toggleModal('modal3.5')">
    <h2>Multi: A 17-in-1 Pocket Tool</h2>
    <p>Fully Designed &middot; Fully Manufactured &middot; Everyday Use</p>
  </div>

  <!-- Project 4 -->
  <div class="portfolio-card" onclick="toggleModal('modal4')">
    <h2>Axis: Autonomous Inverted Double Pendulum</h2>
    <p>Fully Designed &middot; Fully Manufactured &middot; Custom PCBs &middot; In-Simulation Controller</p>
  </div>

  <!-- Project 5 -->
  <div class="portfolio-card" onclick="toggleModal('modal5')">
    <h2>Falcon: Phone-Deployed Drone</h2>
    <p>Fully Designed &middot; Fully Manufactured</p>
  </div>

  <!-- Project 6 -->
  <div class="portfolio-card" onclick="toggleModal('modal6')">
    <h2>Apogex: High Altitude Rockoon</h2>
    <p>Fully Designed &middot; Fully Manufactured &middot; Autonomous Controller &middot; Launched to 36km</p>
  </div>
</div>

<!-- Modals -->
<div id="modal0" class="modal">
  <div class="modal-content">
    <button class="close-btn" onclick="toggleModal('modal0')">&times;</button>
    <h2>Hydra: Self-Rearranging Robot</h2>
    <div class="two-column">
      <div class="text-column">
        <h3>Motivation</h3>
        <p>Humans have shaped the world to suit our needs, creating a utilitarian environment we can inhabit. Anthropomorphic robotics, therefore, serves as a natural bridge to generalized robotics—capable of using the same tools and spaces, and thus performing the same tasks as we do. However, robotics has the potential to achieve much more. What if robots weren't constrained by form? What if they could navigate any conceivable space, grasp objects of any shape, and serve and manipulate any tool? Amorphic robotics opens up every niche in our world — offering possibilities beyond what evolution could provide.</p>
        <h3>Design Overview</h3>
        <p>All self-rearranging robots currently are prohibitively large, move very slowly, and have horribly insufficient control systems. I want to solve all of these problems. I decided to use <em>edges</em> and <em>nodes</em>. Nodes have four electromagnets which can be controlled, and edges can rotate, extend, and flex, with magnetic terminals on each side. This enables self-rearrangement and unrestricted movement. The mechanical and electrical design allows for sub-cm length of edges and 10mm width in each node-edge subsystem.</p>
      </div>
      <div class="image-column">
        <img src="/makerprojects/images/hydra_render.png" alt="Hydra Render">
      </div>
    </div>
    <!-- Move "Some Challenges" section here -->
    <h3>Some Challenges</h3>
    <p>This project is ongoing, so not all of the challenges are known yet, but below are a few that caused me pain...</p>
    <ul>
      <li><strong>Permanent Magnets</strong>: Since the batteries are self-contained within the nodes (and also communicate power via pogo pin contact points to the edges), we want to minimize power usage. Thus, we don't want energy draw when the electromagnets are in contact (i.e. <em>on</em>). So, instead of traditional electromagnets which are on when current is sent through them, I had to use permanent magnets which are off when current is sent through them. Unfortunately, these do not exist for purchase in the size I need, so I manufactured them. To do this, I designed and manufactured a spooling mechanism and computed the solenoid dimensions to generate a specific holding force of the magnet. This necessary holding force was computed through stochastic guarantees on the cumulative force of lattice structures that the overall system could generate. This garauntee is quite cool as there is feedback between torque profiles in the motor, the weight of the motors, and the peak carrying weight of the magnets and their own weight so it turns into an optimization problem! <a href="/makerprojects/images/method_doc.pdf" target="_blank">Document Describing Method</a></li>
      <li><strong>Position Control of Motors</strong>: The motors used are micro-DC motors which cost about $1 each with custom planetary gearboxes (for the motor responsible for rotation) and wormgear drives (for the motor responsible for extension/flexion) and unfortunately are too small to have any encoder setup that I could simply buy. As such, I had to use coin encoders (which only have an accuracy of 180 degrees) and embed them into the back-shaft inside the micro-DC motor. To do this, I had to reconstruct the shell of the motor, which required me to bend zinc sheets very precisely and mount the encoders as part of the body of the motor.</li>
      <li><strong>Parallelized Simulation</strong>: Previous attempts at large-scale self-reassembling robots generally used search algorithms and basic movement primitive structures. But, based on work at the AMBER Lab, I was curious about how we could reduce the high-dimensional decision space of this control system (since it has massive state spaces) using reinforcement learning (RL). I thus set up IsaacSim in a Dockerized container and hosted it on a virtual GPU (since I cannot afford the multi-thousand dollar price tag to buy one). I wrote custom physics for the attachment and reorganization of nodes and edges. I'm currently experimenting with different hierarchically stacked RL-based controllers.</li>
    </ul>
  </div>
</div>

<div id="modal1" class="modal">
  <div class="modal-content">
    <button class="close-btn" onclick="toggleModal('modal1')">&times;</button>
    <h2>Icarus: Humanoid Robot</h2>
    <!-- First section with text on the left and image on the right -->
    <div class="two-column">
      <div class="text-column">
        <h3>Challenges</h3>
        <p>You'll notice that I did not use the typical cylindrical motors to actuate the joints. This was due to cost - each of those (e.g. Unitree B1) are $8,000+ which are personally unaffordable. Instead, I decided to build in the motors to the skeletal structure of the robot. This posed a massive mechanical engineering challenge as parameterizing the model is now nearly impossible. I built an API that plugs into my Fusion 360 for this that draws on available dimensions from Servocity, where I sourced the motors. This enables parameterization of limb lengths so that I can optimize stress profiles in FEA in Fusion 360.</p>
        <h3>Objectives</h3>
        <p>A main objective that I gave myself for this project was to try to mimic the motion patterns of humanoid joints as closely as possible. A good example of this is the scapular motion, which does not follow a typical fixed radius arc. Instead, it moves approximately linearly until an inflection point at which it translates to an arc of approximately fixed radius. To mimic this, I used linear rails with linear bearings with pendulum-esque structures actuated by a central motor. On the linear rails, there are stiff springs. As the linear rail (attached to the shoulders) moves up the rail linearly, they quickly collide with the springs, which then translate the motion to an arc.</p>
        <p>Similarly, shoulder abduction (generally controlled by the supraspinatus and lateral middle deltoid muscles) is controlled by linear rails themselves actuated by in-line motors attached to the spine via universal joints, allowing for a full range of motion.</p>
      </div>
      <div class="image-column">
        <img src="/makerprojects/images/human.PNG" alt="Icarus Render">
      </div>
    </div>
    <!-- Optimizations section in single column -->
    <h3>Optimizations</h3>
    <p>The entire assembly had to be low-cost. Because of the in-line motor design and the entirely custom gearboxes, it is able to be assembled at the cost of approximately $3,000. To achieve this, I had to design a Fusion 360 widget to automatically parameterize and generate crown gearboxes since I needed to translate axial motion from the motors, which is in-line with the joints, to a perpendicular motion while also controlling the exact torque profiles of the joints.</p>
    <p>The use of custom-coded widgets was especially useful because I was computing the necessary torque profiles of the different joints through walking simulation in MuJoCo. The walking dynamics were manually defined in the beginning after a long attempt using Pinocchio.</p>
    <!-- Manufacturing section -->
    <h3>Manufacturing</h3>
    <p>Due to budget constraints, I was only able to manufacture the hip-down parts. Below, I showcase one of the legs and the knee joint. All of the parts were manufactured from aluminum (a fastener for the ankle was steel due to shearing concerns) using a 5-axis CNC for 3D parts and a waterjet for the 2D parts.</p>
    <!-- Third set of side-by-side images -->
    <div class="small-image-row">
      <img src="/makerprojects/images/gearbox.png" alt="Gearbox">
      <img src="/makerprojects/images/leg.png" alt="Leg">
    </div>
    <!-- Stress-Test section -->
    <h3>Stress-Test</h3>
    <p>After simulating necessary joint torque values, I evaluated how well the manufactured joints matched. Compared to simulated values, the resulting torque profiles were nearly identical. Below is an interesting comparison to humanoid joint profiles, which the robotic joints universally outperformed.</p>
    <!-- Single full-width image -->
    <img src="/makerprojects/images/stress_test.png" alt="Icarus Robot Close-up" class="centered-image">
  </div>
</div>


<div id="modal2" class="modal">
  <div class="modal-content">
    <button class="close-btn" onclick="toggleModal('modal2')">&times;</button>
    <h2>FINGIE: 27 DoF Robotic Hand</h2>
    <div class="medium-image-row">
        <img src="/makerprojects/images/fingie1.png" alt="view1">
        <img src="/makerprojects/images/fingie2.png" alt="view2">
    </div>
    <h3>Description</h3>
    <p>The goal of this project was to use creative manufacturing techniques and materials to biomechanically simulate anthropomorphic hand movements. Almost all prosthetics/robotic hands on the market are maximum of 10-13 DoF, this project aims to capture the full 27 DoF present in normal human hands.</p>
    <h3>Some Challenges</h3>
    <ul>
      <li><strong>Complex Joint Dynamics</strong>: There are so many complex dynamics in the human hand. Just squeeze your metacarpals together, that's not even generally considered a degree of motion but it is! The thumb is an absolute mess with how it interacts with the trapezium (still better than the mess of bones in the foot though)! So, it was relatively obvious from the start that simple joints using bearings, bushings, etc. would be pointless since half of the joints work in multiple dimensions simultaneously anyway. So, what I became interested in what flexible resin printing (all of the white in the renders above). This enables twisting, compression, extension, etc. of what could be considered ligaments and tendons. These were wrapped around the base and end of the metacarpals and bolted into place. They were also snap-fitted to the back of the fingers and act as the grip as well on the distal joints.</li>
      <li><strong>Long-Range Force Communication</strong>: We know from prosthetics that EMG measurements in the palm/hand are essentially non-existent and similarly anatomically we know that the muscles responsible for hand movement are almost entirely activated and contained within the forearm. Similarly, for this project, I housed the actuators which were simple servo motors with about 10kg/cm of torque with a custom spool attachment on top. These spools were wrapped with kevlar string and routed through holes in the hand to actuate different directions. An added benefit of the flexible resin prints is that inverse movement already occurs without active actuation, so the motors only need to actuate joints in one direction in general.</li>
      <li><strong>Abduction & Adduction of Phlanges</strong>: If I were to return to this project, I would custom manufacture gear boxes to fit inside of the palm and between the metacarpals to do much of the hand's actuation, but I did this project when I was less confident in my mechanical engineering, so I decided instead to deal with non-tendon-actuated movement by simply carving out an area in the phalanges in the fingers and inserting a micro-servo motor which then locks its arm via jointed bolt to the end of the metacarpals, and thus achieves direct drive of the abduction/adduction motion.</li>
    </ul>
    <h3>Where This Ended Up</h3>
    All of this project was manufactured back when was working on it, but it ended up failing because of the very low fidelity of control that I could exert on each joint. This was a combination of how I used tendons and flexible ligament structures in the design. I have given some thought to how I would redo this if I were to give it another go. Some thoughts are in this <a href="/makerprojects/images/design_doc.pdf" target="_blank">design document</a>.
  </div>
</div>

<div id="modal3" class="modal">
  <div class="modal-content">
    <button class="close-btn" onclick="toggleModal('modal3')">&times;</button>
    <h2>Dum-E: Modular Robotic Arm & Generalized End Effector</h2>
    <div class="two-column">
      <div class="text-column">
        <h3>Description</h3>
        <p>My intention was to hang this robotic arm from the ceiling and have a large enough range of motion to reach any object in about a third of my dorm room. Due to size, utility requirements, etc. I had multiple goals</p>
        <ul>
          <li><strong>Modularity</strong>: Due to the number of joints, I designed all of them to share the same internal structure with differing mechanically parameterized outer diameters. </li>
          <li><strong>Generalized End Effector</strong>: I wanted the arm to be very multi-use and as such, I designed numerous different end effectors such as grippers, drills, electromagnetic holders, and a couple others. The end effector of the arm used a servo mechanism to lock the attached end effector into place and used pogo pins to communicate power and datastreams.</li>
          <li><strong>Inverse Kinematics</strong>: This was the first project that I attempted inverse kinematics for and largely succeeded. I used MuJoCo to produce a digital twin and update the positioning in real-time as the robotic arm moved.</li>
          <li><strong>Custom PCBs</strong>: I used a magnetically locking drawer in the base of the arm to house the Raspberry Pi 4B+ which acted as the central controller. Since there were so many joints in series and I couldn't fit dozens of wires in the housing of the arm, I designed and manufactured custom PCBs which used modbus commands to control each motor individually based on indices sent in the commands (this thus reduced the number of wires to a total of four).</li>
        </ul>
      </div>
      <div class="image-column">
        <img src="/makerprojects/images/bodies1.png" alt="body Render">
      </div>
    </div>
    <h3>Modular Joint Design</h3>
    <div class="small-image-row">
        <img src="/makerprojects/images/joint1.png" alt="view1">
        <img src="/makerprojects/images/joint2.png" alt="view2">
    </div>
    <h3>Generalized End Effector Design</h3>
    <div class="small-image-row">
        <img src="/makerprojects/images/endeffector1.png" alt="view1">
        <img src="/makerprojects/images/endeffector2.png" alt="view2">
    </div>
  </div>
</div>

<div id="modal3.5" class="modal">
  <div class="modal-content">
    <button class="close-btn" onclick="toggleModal('modal3.5')">&times;</button>
    <h2>Multi: A 17-in-1 Pocket Tool</h2>
    <div class="two-column">
      <div class="text-column">
        <p>Completed in 2023. Description Coming Soon!</p>
      </div>
      <div class="image-column">
        <img src="/makerprojects/images/tool.png" alt="Multitool">
      </div>
    </div>
  </div>
</div>

<div id="modal4" class="modal">
  <div class="modal-content">
    <button class="close-btn" onclick="toggleModal('modal4')">&times;</button>
    <h2>Axis: Autonomous Inverted Double Pendulum</h2>
    <p>Completed in 2021. Description Coming Soon!</p>
  </div>
</div>

<div id="modal5" class="modal">
  <div class="modal-content">
    <button class="close-btn" onclick="toggleModal('modal5')">&times;</button>
    <h2>Falcon: Phone-Deployed Drone</h2>
    <div class="two-column">
      <div class="text-column">
        <p>Completed in 2021. Description Coming Soon!</p>
      </div>
      <div class="image-column">
        <img src="/makerprojects/images/falcon.png" alt="Falcon Model">
      </div>
    </div>    
  </div>
</div>

<div id="modal6" class="modal">
  <div class="modal-content">
    <button class="close-btn" onclick="toggleModal('modal6')">&times;</button>
    <h2>Apogex: High Altitude Rockoon</h2>
    <p>Completed in 2020. Description Coming Soon!</p>
    <div class="centered-image">
        <img src="/makerprojects/images/rocket.png" alt="view1">
    </div>
    <div class="small-image-row">
        <img src="/makerprojects/images/launch.png" alt="view1">
        <img src="/makerprojects/images/dog.png" alt="view2">
    </div>
    <div class="small-image-row">
        <img src="/makerprojects/images/electronics.png" alt="view1">
        <img src="/makerprojects/images/closeup.png" alt="view2">
    </div>
  </div>
</div>

<!-------------------------------------------- JS & Stylings -------------------------------------------->

<!-- JavaScript for Modal Toggle -->
<script>
  function toggleModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      const isVisible = modal.classList.contains("show-modal");
      modal.classList.toggle("show-modal", !isVisible);
      document.body.classList.toggle("modal-open", !isVisible);
    }
  }

  // Close modal when clicking outside of it
  window.addEventListener('click', function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach((modal) => {
      if (event.target === modal) {
        modal.classList.remove("show-modal");
        document.body.classList.remove("modal-open");
      }
    });
  });
</script>

<!-- CSS for the modal and portfolio grid -->
<!-- CSS for the modal and portfolio grid with fade-in/out effect and adjusted text sizes -->
<style>
  .centered-image {
    display: block;           /* Makes image act like a block-level element */
    margin: 0 auto;           /* Centers the image horizontally */
    width: 50%;               /* Sets image width to 50% of its container */
    max-width: 50%;          /* Ensures image does not exceed container width */
    height: auto;             /* Maintains the aspect ratio */
}

/* Modal Content Styling */
.modal-content {
    background-color: #fff;
    border-radius: 8px;
    padding: 20px;
    width: 80vw;
    height: auto;
    position: relative;
    text-align: left;
    overflow-y: auto;
    max-height: 80vh;
    box-sizing: border-box;
}

/* Two-Column Layout for First Section */
.two-column {
    display: grid;
    grid-template-columns: 1fr 1fr; /* Two equal-width columns */
    gap: 20px;
    margin-bottom: 20px;
}

.text-column {
    /* No additional alignment styling needed */
}

.image-column img {
    width: 100%; /* Make the image take up full width of the column */
    height: auto;
    border-radius: 4px;
}

/* Image Row Styling for other sections */
.image-row {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 20px;
}

.image-row img {
    width: 48%;
    height: auto;
    border-radius: 4px;
}

.small-image-row {
    display: flex;
    justify-content: space-around;
    align-items: flex-start; /* Align images to the top of the row */
    gap: 10px;
    margin-bottom: 20px;
}

.small-image-row img {
    width: 48%; /* Scale these images to 48% of the container width */
    max-width: 20%; /* Prevent the image from exceeding its container */
    height: auto; /* Maintain aspect ratio */
    border-radius: 4px;
    object-fit: contain; /* Ensures aspect ratio is maintained without stretching */
}

.medium-image-row {
    display: flex;
    justify-content: center; /* Center the group horizontally */
    align-items: center; /* Center images of different heights vertically */
    gap: 10px;
    margin-bottom: 20px;
}

.medium-image-row img {
    width: 48%; /* Scale these images to 48% of the container width */
    max-width: 50%; /* Prevent the image from exceeding its container */
    height: auto; /* Maintain aspect ratio */
    border-radius: 4px;
    object-fit: contain; /* Ensures aspect ratio is maintained without stretching */
}


  /* Portfolio Grid */
  .portfolio-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
    max-width: 100%;
    margin-top: 20px;
  }

  .portfolio-card {
    background-color: #ffffff;
    border: 1px solid #ddd;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    padding: 15px;
    text-align: center;
    transition: transform 0.2s;
    cursor: pointer;
    width: auto;
  }

  .portfolio-card:hover {
    transform: translateY(-5px);
  }

  .portfolio-card img {
    width: 100%;
    height: auto;
    border-radius: 4px;
    margin-bottom: 10px;
  }

  .portfolio-card h2 {
    font-size: 1.2em; /* Original font size for project titles */
    margin: 10px 0;
  }

  .portfolio-card p {
    font-size: 0.95em; /* Original font size for project descriptions */
    color: #555;
  }

  /* Modal Styles */
  .modal {
    display: flex;
    justify-content: center;
    align-items: center;
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background-color: rgba(0, 0, 0, 0.8);
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.3s ease, visibility 0.3s ease;
    z-index: 1000;
  }

  .show-modal {
    opacity: 1;
    visibility: visible;
  }

  .show-modal .modal-content {
    transform: scale(1);
  }

  .modal-content img {
    width: 100%;
    height: auto;
    border-radius: 4px;
    margin-top: 10px;
  }

  .modal-content h2 {
    margin-top: 0;
  }

  .close-btn {
    position: absolute;
    top: 10px;
    right: 15px;
    font-size: 28px;
    color: #333;
    background: none;
    border: none;
    cursor: pointer;
    z-index: 10;
  }

  .modal-open {
    overflow: hidden;
  }
</style>
