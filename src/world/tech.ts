export type Tech = {
  name: string;
  iconUrl?: string;
  iconClassName?: string;
  label?: string;
  href: string;
};

// Curated from: Languages & Web, AI/ML & Data, Dev Tools & Cloud.
// Icons sourced from Devicon CDN for quick iteration.
export const techStack: Tech[] = [
  // Languages & Web
  {
    name: "Java",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg",
    href: "https://www.oracle.com/java/",
  },
  {
    name: "Python",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg",
    href: "https://www.python.org/",
  },
  {
    name: "JavaScript",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg",
    href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
  },
  {
    name: "React",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
    href: "https://react.dev/",
  },
  {
    name: "Node.js",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg",
    href: "https://nodejs.org/",
  },
  {
    name: "Postgres",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg",
    href: "https://www.postgresql.org/",
  },
  {
    name: "MongoDB",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg",
    href: "https://www.mongodb.com/",
  },
  {
    name: "HTML/CSS",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg",
    href: "https://developer.mozilla.org/en-US/docs/Web",
  },
  {
    name: "C",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/c/c-original.svg",
    href: "https://en.cppreference.com/w/c",
  },
  {
    name: "C++",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg",
    href: "https://en.cppreference.com/w/",
  },
  {
    name: "Assembly",
    label: "ASM",
    href: "https://en.wikipedia.org/wiki/Assembly_language",
  },

  // AI/ML & Data
  {
    name: "TensorFlow",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tensorflow/tensorflow-original.svg",
    href: "https://www.tensorflow.org/",
  },
  {
    name: "PyTorch",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pytorch/pytorch-original.svg",
    href: "https://pytorch.org/",
  },
  {
    name: "scikit-learn",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/scikitlearn/scikitlearn-original.svg",
    href: "https://scikit-learn.org/",
  },
  {
    name: "OpenCV",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/opencv/opencv-original.svg",
    href: "https://opencv.org/",
  },
  {
    name: "NumPy",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/numpy/numpy-original.svg",
    href: "https://numpy.org/",
  },
  {
    name: "Pandas",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pandas/pandas-original.svg",
    href: "https://pandas.pydata.org/",
  },
  {
    name: "RAG",
    label: "RAG",
    href: "https://en.wikipedia.org/wiki/Retrieval-augmented_generation",
  },

  // Dev Tools & Cloud
  {
    name: "Git",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg",
    href: "https://git-scm.com/",
  },
  {
    name: "Docker",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg",
    href: "https://www.docker.com/",
  },
  {
    name: "Kubernetes",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kubernetes/kubernetes-plain.svg",
    href: "https://kubernetes.io/",
  },
  {
    name: "AWS",
    // The `original.svg` asset is missing/unreliable on some CDNs; wordmark is widely available.
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-original-wordmark.svg",
    iconClassName: "h-6 w-auto",
    href: "https://aws.amazon.com/",
  },
  {
    name: "Azure",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/azure/azure-original.svg",
    href: "https://azure.microsoft.com/",
  },
  {
    name: "VS Code",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg",
    href: "https://code.visualstudio.com/",
  },
  {
    name: "Jupyter",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jupyter/jupyter-original.svg",
    href: "https://jupyter.org/",
  },
];
