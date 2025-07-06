import { useState } from "react";
import ChevronDown from "./assets/svg.tsx";
// import viteLogo from "/vite.svg";
// import { build } from "vite";
import "./App.css";

class Directory {
    name: string;
    padding: number | null;
    next?: (Directory | File)[] | null;
    render?: boolean;
    selected?: boolean;

    constructor(name: string) {
        this.name = name;
        this.padding = null;
        this.next = null;
    }

    clone(){
        const newDirectory = new Directory(this.name);
        newDirectory.padding = this.padding;
        newDirectory.render = this.render;
        newDirectory.selected = this.selected;
        return newDirectory;
    }
}
class File {
    name: string;
    padding: number;
    text? : string;
    opened?: boolean;
    selected?: boolean;
    fileSelect?: boolean;

    constructor(name: string, text?: string) {
        this.name = name;
        this.padding = 0;
        this.text = text;
    }

    clone(){
        const newFile = new File(this.name, this.text);
        newFile.padding = this.padding;
        newFile.opened = this.opened;
        newFile.selected = this.selected;
        newFile.fileSelect = this.fileSelect;
        return newFile;
    }
}

const root = new Directory("root");

const applications = new Directory("applications");
const downloads = new Directory("downloads");
const documents = new Directory("documents");
const desktop = new Directory("desktop");
const projects = new Directory("projects");

const python = new Directory("python");
const javascript = new Directory("javascript");
const rust = new Directory("rust");

const videos = new Directory("videos");

const angular = new Directory("angular");

const polynomial_py = new File("polynomial.py", "print('hello world')");
const test_py = new File("test.py");

const arithmetic_js = new File("arithmetic.js", "console.log('2 + 2')");

const test_rs = new File("test.rs", "fn main() { println!(\"Hello, Rust!\"); }");


// Connect nodes randomly to form a tree
root.next = [applications, downloads, documents, desktop, projects];
applications.next = [python, javascript, rust];
downloads.next = [videos];
projects.next = [angular];
python.next = [polynomial_py, test_py];
javascript.next = [arithmetic_js];
rust.next = [test_rs];

let unique_key = 0;
function addKey(){
    unique_key ++;
    return unique_key;
}

interface DirectoryComponentProps {
    name: string;
    padding: number;
    render?: boolean;
    selected?: boolean;
    changeRender?: () => void;
}
interface FileComponentsProps {
    name: string;
    padding: number;
    selected?: boolean;
    changeRender?: () => void;
}
interface FileTabProps {
    name: string;
    selected?: boolean;
    setChange?: () => void;
    removeFile?: () => void;
}
interface StructureProps {
    nodeArray?: (Directory | File)[];
    openedIndex?: number[];
    method?: (index: number) => void;
}

function DirectoryComponent(props: DirectoryComponentProps): JSX.Element {
    
    const {name, selected, padding, render, changeRender} = props;
    let DropElement: JSX.Element = <></>;
    if (render) {
        DropElement = <ChevronDown width={16} height={16} className="text-gray-500" />;
    }else{
        DropElement = <ChevronDown width={16} height={16} className="text-gray-500 rotate-270" />;
    }
    const baseClass = "text-left w-[100%] border flex flex-row";
    const className = selected 
    ? `${baseClass} bg-blue-200 border-blue-300 items-center` 
    : `${baseClass} bg-white border-gray-50 items-center hover:bg-gray-200`

    return (
        <button 
        className={className}
        style={{paddingLeft: `${padding}%`}}
        onClick={changeRender}
        >{DropElement}<div>{name}</div></button>
    );
}

function FileComponents(props: FileComponentsProps): JSX.Element {

    const {name, selected, padding, changeRender} = props;

    const baseClasses = "text-left w-[100%] border";
    const className = selected
    ? `${baseClasses} bg-blue-200 border-blue-300`
    : `${baseClasses} bg-white hover:bg-gray-200 border-gray-50`;

    return (
    <button
        className={className}
        style={{ paddingLeft: `${padding}%` }}
        onClick={changeRender}>
        <div>{name}</div>
    </button>
    );
}

function FileTabComponents(props: FileTabProps): JSX.Element {

    const {name, selected, setChange, removeFile} = props;

    console.log(selected)

    const baseClass = "border flex flex-row w-[20%] pl-[1%]";
    const className = selected ? `${baseClass} border-black bg-white`
        : `${baseClass} border-gray-300 bg-[#fefefe]`;

    return (
        <div className = {className}>
            <button className={`text-left w-[85%]`} onClick={setChange}>
                {name}
            </button>
            <button className={`$text-left w-[15%]`} onClick={removeFile}>
                x
            </button>
        </div>

    );
}

function buildTree(initilalDirectory: Directory, paddingIncr: number): (Directory | File)[] {

    // This function will traverse the tree starting from the initial node
    const nodeArray: (File|Directory)[] = [];
    const stack: (File|Directory|null)[] = [initilalDirectory];
    let padding = -paddingIncr + 2;
    
    while (stack.length > 0) {

        const current = stack.pop();

        if (current) {

            stack.push(null); // Add a null to indicate the end of this level

            padding += paddingIncr;
            current.padding = padding;
            current.selected = false; // Default selected value for all nodes
            if (current instanceof Directory) {
                current.render = true; // Default render value for directories
            }else if (current instanceof File) {
                current.opened = false; // Default text value for files
                current.fileSelect = false; // Default file select value for files
            }
            nodeArray.push(current)

            if ('next' in current && current.next) {
                for (let i = current.next.length - 1; i >= 0; i--) {
                    stack.push(current.next[i]);
                }
            }
        }else {
            padding -= paddingIncr;
        }
    }
    return nodeArray;

}

function NodeTree(props: StructureProps): JSX.Element[] {

    const {nodeArray, method} = props;

    if (!nodeArray) {
        return [];
    }

    const returnComponent: JSX.Element[] = [];

    let min_ = -1;
    for (let i = 0; i < nodeArray.length; i++) {
        const node = nodeArray[i];
        let append = false;
        if (node.padding && (node.padding <= min_ || min_ === -1)) {
            if (node instanceof Directory && node.render) {
                min_ = -1;
            }else {
                min_ = node.padding;
                append = true;
            }
        }
        if (min_ === -1 || append) {
            if (node instanceof File) {
                // console.log('hi')
                returnComponent.push(
                    <FileComponents
                        key={addKey()} 
                        name={node.name} 
                        padding={node.padding || 0} 
                        selected={node.selected}
                        changeRender={() => method?.(i)}>
                    </FileComponents>
                )
            }else if (node instanceof Directory){
                returnComponent.push(
                    <DirectoryComponent
                        key={addKey()} 
                        name={node.name} 
                        padding={node.padding || 0} 
                        render={node.render} 
                        selected={node.selected}
                        changeRender={() => method?.(i)}>
                    </DirectoryComponent>
                )
            }
        }
    }

    return (returnComponent);
}




function FileText(props: {Node: (File | Directory | null)}): JSX.Element {

    const {Node} = props;
    console.log(Node);
    if (Node instanceof File && Node.text) {
        return (
            <div className="flex flex-col w-[100%] h-[96%] p-[2%]">
                <textarea 
                    className="w-[100%] h-[100%]"
                    value={Node.text}
                    readOnly
                ></textarea>
            </div>
        )
    }
    return (<div></div>)
}

function OpenedFiles(props: StructureProps): JSX.Element {
    const {nodeArray, openedIndex, method} = props;
    if (!openedIndex || !nodeArray) {
        return <div></div>;
    }
    const OpenedFilesComponent: JSX.Element[] = [];

    for (const i of openedIndex) {
        const node = nodeArray[i];

        if (node instanceof File) {
            OpenedFilesComponent.push(
                <FileTabComponents 
                    key={addKey()} 
                    name={node.name}  
                    selected={node.fileSelect} 
                    setChange={() => {
                        method?.(i);
                    }}
                    removeFile={() => {
                        method?.(-i);
                    }}>
                </FileTabComponents>
            )
        }
    }

    return (
        <div className="flex flex-row border border-gray-300 w-[100%] h-[4%]">
            {OpenedFilesComponent.length > 0 ? OpenedFilesComponent : 
            <div className="flex text-gray-500 items-center pl-[1%]">No Files Opened</div>}
        </div>

    )
}


export default function MyApp() {

    const [structures, setStructures] = useState<{
        treeArr: (Directory | File)[]; 
        openedArray: number[];
    }>({
        treeArr: buildTree(root, 5).map(node => node.clone()),
        openedArray: []
    });
    
    let fileSelected: File = new File("No File Selected");

    const changeTree = (index: number) => {

        let ind: number = index;

        let remove = false;
        if (index < 0){
            remove = true;
            ind = -index
        }

        const copiedTreeArr = structures.treeArr.map(node => node.clone());
        const copiedOpenArr: number[] = structuredClone(structures.openedArray)
        const node = copiedTreeArr[ind];

        if (node instanceof Directory) {
            node.render = !node.render;
        }else if (node instanceof File) {
            
            if (remove) {
                const indexToRemove = copiedOpenArr.indexOf(ind);
                if (indexToRemove !== -1) {
                    copiedOpenArr.splice(indexToRemove, 1);
                }
                node.opened = false;
                node.fileSelect = false;
                node.selected = false;
                setStructures({treeArr: copiedTreeArr, openedArray: copiedOpenArr});
                return;
            }else{
                if (!copiedOpenArr.includes(ind)) {
                    copiedOpenArr.push(ind);
                }
            }
        }

        for (const node_ of copiedTreeArr) {
            node_.selected = false;
            if (node instanceof File && node_ instanceof File) {
                node_.fileSelect = false;
            }
        }

        node.selected = true;
        if (node instanceof File) {
            node.fileSelect = true;
        }

        let max_padding = node.padding || 0;
        for (let i = ind; i >= 0; i--) {
            const node_ = copiedTreeArr[i];
            if (node_.padding && node_ instanceof Directory && node_.padding < max_padding) {
                node_.render = true;
                max_padding = node_.padding;
            }
        }
        
        setStructures({treeArr: copiedTreeArr, openedArray: copiedOpenArr});
    }

    for (const node of structures.treeArr) {
        if (node instanceof File && node.fileSelect) {
            fileSelected = node;
        }
    }
    
    return (
        <div className="flex flex-row w-screen h-screen">
            <div className="bg-yellow-2 flex flex-col items-start w-[50%] h-[100%] border border-black">
                <div className="text-[25px] font-bold p-[2%]">
                    File System
                </div>
                <NodeTree nodeArray={structures.treeArr} method={changeTree}></NodeTree>
            </div>

            <div className="flex flex-col w-[50%] h-[100%]">
                <OpenedFiles nodeArray={structures.treeArr} openedIndex={structures.openedArray} method={changeTree}></OpenedFiles>
                <FileText Node={fileSelected}></FileText>
            </div>
            
        </div>
    );
}

